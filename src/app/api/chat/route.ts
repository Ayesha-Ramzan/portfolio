import { GoogleGenAI } from "@google/genai";
import { createChatRateLimiter, readChatRequest } from "@/lib/chat";
import { buildSystemPrompt, fallbackAnswer } from "@/lib/knowledge";

const retryAfter = createChatRateLimiter();
const providerTimeoutMs = 25_000;

function chatResponse(body: BodyInit, status = 200, headers?: Record<string, string>) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const wait = retryAfter(ip);
  if (wait) {
    return chatResponse("You're sending messages quickly. Please wait a minute and try again.", 429, {
      "Retry-After": String(wait),
    });
  }

  const messages = await readChatRequest(req);
  if (messages === 413) return chatResponse("Request too large", 413);
  if (messages === 400) return chatResponse("Bad request", 400);
  const last = messages.at(-1)!;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return chatResponse(fallbackAnswer(last.text));

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Visitor" : "Aira"}: ${m.text}`)
    .join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const stream = await ai.interactions.create({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      system_instruction: buildSystemPrompt(),
      input: `Conversation so far:\n${transcript}\n\nWrite Aira's next reply.`,
      generation_config: { temperature: 0.5, max_output_tokens: 500 },
      store: false,
      stream: true,
    }, { signal: AbortSignal.any([req.signal, AbortSignal.timeout(providerTimeoutMs)]) });

    const encoder = new TextEncoder();
    async function* reply() {
      let sent = false;
      try {
        for await (const event of stream) {
          if (event.event_type !== "step.delta" || event.delta.type !== "text") continue;
          const text = event.delta.text;
          if (!sent && !text.trim()) continue;
          sent = true;
          yield text;
        }
      } catch (err) {
        if (req.signal.aborted) return;
        console.error("[chat] stream failed", err instanceof Error ? err.name : "UnknownError");
        if (sent) yield "\n\nMy reply was interrupted. Please try again.";
      }
      if (!sent) yield fallbackAnswer(last.text);
    }

    const chunks = reply();
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { value, done } = await chunks.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      },
      async cancel() {
        await chunks.return(undefined);
      },
    });
    return chatResponse(body);
  } catch (err) {
    if (!req.signal.aborted) console.error("[chat] Gemini request failed", err instanceof Error ? err.name : "UnknownError");
    return chatResponse(fallbackAnswer(last.text));
  }
}
