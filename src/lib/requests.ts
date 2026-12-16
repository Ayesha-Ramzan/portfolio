const RATE_WINDOW_MS = 60_000;
const MAX_TRACKED_CLIENTS = 5000;

export async function readJsonRequest(request: Request, maxBytes: number): Promise<{ body: unknown } | 400 | 413> {
  if (Number(request.headers.get("content-length")) > maxBytes) return 413;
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
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {});
        return 413;
      }
      json += decoder.decode(value, { stream: true });
    }
    return { body: JSON.parse(json + decoder.decode()) };
  } catch {
    return 400;
  } finally {
    reader.releaseLock();
  }
}

export function createRateLimiter(maxRequests: number) {
  const hits = new Map<string, number[]>();

  // Entries are ordered by their last accepted request.
  return function retryAfter(client: string, now = Date.now()): number {
    const recent = (hits.get(client) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
    if (recent.length >= maxRequests) {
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
