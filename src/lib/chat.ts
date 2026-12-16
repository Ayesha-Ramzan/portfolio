import { createRateLimiter, readJsonRequest } from "./requests";

export type ChatMessage = { role: "user" | "assistant"; text: string };

export const MAX_CHAT_MESSAGES = 12;
export const MAX_CHAT_CHARS = 600;
const MAX_BODY_BYTES = 64 * 1024;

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
  const result = await readJsonRequest(request, MAX_BODY_BYTES);
  return typeof result === "number" ? result : parseChatMessages(result.body) ?? 400;
}

export function createChatRateLimiter() {
  return createRateLimiter(12);
}
