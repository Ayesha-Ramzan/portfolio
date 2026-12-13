export type ChatMessage = { role: "user" | "assistant"; text: string };

export const MAX_CHAT_MESSAGES = 12;
export const MAX_CHAT_CHARS = 600;
const MAX_BODY_BYTES = 64 * 1024;
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
const MAX_TRACKED_CLIENTS = 5000;

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  return "role" in value && (value.role === "user" || value.role === "assistant") &&
    "text" in value && typeof value.text === "string" && value.text.trim().length > 0;
}

export function parseChatMessages(body: unknown): ChatMessage[] | null {
  if (typeof body !== "object" || body === null || !("messages" in body) || !Array.isArray(body.messages)) {
    return null;
  }
  const messages: unknown[] = body.messages.slice(-MAX_CHAT_MESSAGES);
  if (!messages.every(isChatMessage) || messages.at(-1)?.role !== "user") return null;
  return messages.map(({ role, text }) => ({ role, text: text.trim().slice(0, MAX_CHAT_CHARS) }));
}

export async function readChatRequest(request: Request): Promise<ChatMessage[] | 400 | 413> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return 413;
  if (!request.body) return 400;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let json = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return 413;
      }
      json += decoder.decode(value, { stream: true });
    }
    return parseChatMessages(JSON.parse(json + decoder.decode())) ?? 400;
  } catch {
    return 400;
  } finally {
    reader.releaseLock();
  }
}

export function createChatRateLimiter() {
  const hits = new Map<string, number[]>();

  // Entries are ordered by their last accepted request.
  return function retryAfter(client: string, now = Date.now()): number {
    const recent = (hits.get(client) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
    if (recent.length >= MAX_REQUESTS) {
      return Math.ceil((recent[0] + RATE_WINDOW_MS - now) / 1000);
    }

    hits.delete(client);
    if (hits.size >= MAX_TRACKED_CLIENTS) {
      const [oldest, times] = hits.entries().next().value!;
      const expires = times.at(-1)! + RATE_WINDOW_MS;
      if (expires > now) return Math.ceil((expires - now) / 1000);
      hits.delete(oldest);
    }
    hits.set(client, [...recent, now]);
    return 0;
  };
}
