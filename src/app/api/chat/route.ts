import { GoogleGenAI } from "@google/genai";
import { buildSystemPrompt, fallbackAnswer } from "@/lib/knowledge";

type Msg = { role: "user" | "assistant"; text: string };

const MAX_MESSAGES = 12;
const MAX_CHARS = 600;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 12;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function textStream(text: string) {
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) return textStream("You're sending messages quickly. Please wait a minute and try again.");

  let messages: Msg[];
  try {
    const body = await req.json();
    messages = (Array.isArray(body?.messages) ? body.messages : [])
      .filter((m: Msg) => (m?.role === "user" || m?.role === "assistant") && typeof m.text === "string")
      .slice(-MAX_MESSAGES)
      .map((m: Msg) => ({ role: m.role, text: m.text.slice(0, MAX_CHARS) }));
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const last = messages.at(-1);
  if (!last || last.role !== "user") return new Response("Bad request", { status: 400 });

  if (!process.env.GEMINI_API_KEY) return textStream(fallbackAnswer(last.text));

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Visitor" : "Aira"}: ${m.text}`)
    .join("\n");

  try {
    const ai = new GoogleGenAI({});
    const stream = await ai.interactions.create({
      model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
      system_instruction: buildSystemPrompt(),
      input: `Conversation so far:\n${transcript}\n\nWrite Aira's next reply.`,
      generation_config: { temperature: 0.5, max_output_tokens: 500 },
      store: false,
      stream: true,
    });

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        let sent = false;
        try {
          for await (const event of stream) {
            if (event.event_type === "step.delta" && event.delta.type === "text") {
              sent = true;
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
        } catch (err) {
          console.error("[chat] stream error", err);
        }
        if (!sent) controller.enqueue(encoder.encode(fallbackAnswer(last.text)));
        controller.close();
      },
    });
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[chat] gemini error", err);
    return textStream(fallbackAnswer(last.text));
  }
}
