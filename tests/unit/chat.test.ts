import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "@/app/api/chat/route";
import { createChatRateLimiter, parseChatMessages, readChatRequest } from "@/lib/chat";
import { fallbackAnswer } from "@/lib/knowledge";

test("chat validation bounds history and text and requires a non-blank visitor turn", () => {
  assert.equal(parseChatMessages(null), null);
  assert.equal(parseChatMessages({ messages: [{ role: "assistant", text: "Hello" }] }), null);
  assert.equal(parseChatMessages({ messages: [{ role: "user", text: " \n " }] }), null);
  assert.equal(parseChatMessages({ messages: [{ role: "system", text: "Hello" }, { role: "user", text: "Hi" }] }), null);
  const messages = Array.from({ length: 13 }, (_, i) => ({ role: "user", text: `  ${i}${"a".repeat(610)}  ` }));
  const result = parseChatMessages({ messages });
  assert.equal(result?.length, 12);
  assert.equal(result[0].text, `1${"a".repeat(599)}`);
});

test("body limit applies while reading a request with no Content-Length", async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(40_000));
      controller.enqueue(new Uint8Array(30_000));
      controller.close();
    },
  });
  const init = { method: "POST", body, duplex: "half" };
  assert.equal(await readChatRequest(new Request("http://localhost/api/chat", init)), 413);
});

test("rate limits expire and rejected requests do not extend the window", () => {
  const limit = createChatRateLimiter();
  for (let i = 0; i < 12; i++) assert.equal(limit("client-a", 0), 0);
  assert.equal(limit("client-a", 59_000), 1);
  assert.equal(limit("client-b", 59_000), 0);
  assert.equal(limit("client-a", 60_000), 0);
});

test("limiter retains active quotas at capacity and reclaims expired client entries", () => {
  const limit = createChatRateLimiter();
  for (let i = 0; i < 5000; i++) assert.equal(limit(`client-${i}`, 0), 0);
  for (let i = 1; i < 12; i++) assert.equal(limit("client-0", 1000), 0);
  assert.equal(limit("new", 59_000), 1);
  assert.equal(limit("new", 60_000), 0);
  assert.equal(limit("client-0", 60_000), 0);
  assert.equal(limit("client-0", 60_000), 1);
});

function chatRequest() {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", text: "Hi" }] }),
  });
}

function sse(...texts: string[]) {
  const body = texts.map((text) => `event: step.delta\ndata: ${JSON.stringify({
    event_type: "step.delta", delta: { type: "text", text },
  })}\n\n`).join("");
  return new Response(body, { headers: { "content-type": "text/event-stream" } });
}

test("chat streams Gemini text through the SDK using the configured key", async (t) => {
  const original = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "qa-only-key";
  t.after(() => {
    if (original === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = original;
  });
  const provider = t.mock.method(globalThis, "fetch", async () => sse("", "Salam", " دنیا"));

  const response = await POST(chatRequest());
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "Salam دنیا");
  assert.equal(provider.mock.callCount(), 1);
  const request = provider.mock.calls[0].arguments[0] as Request;
  assert.equal(request.headers.get("x-goog-api-key"), "qa-only-key");
  const payload = await request.json();
  assert.match(payload.input, /Visitor: Hi/);
  assert.equal(payload.store, false);
});

test("chat falls back when Gemini returns no text or a failed response", async (t) => {
  const original = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "qa-only-key";
  t.after(() => {
    if (original === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = original;
  });
  t.mock.method(console, "error", () => {});
  const provider = t.mock.method(globalThis, "fetch", async () => sse("  "));
  assert.equal(await (await POST(chatRequest())).text(), fallbackAnswer("Hi"));
  provider.mock.mockImplementation(async () => new Response('{"error":{"message":"Unavailable"}}', {
    status: 400,
    headers: { "content-type": "application/json" },
  }));
  assert.equal(await (await POST(chatRequest())).text(), fallbackAnswer("Hi"));
  assert.equal(provider.mock.callCount(), 2);
});

test("chat marks a partial Gemini response when the stream disconnects", async (t) => {
  const original = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "qa-only-key";
  t.after(() => {
    if (original === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = original;
  });
  t.mock.method(console, "error", () => {});
  const bytes = new Uint8Array(await sse("Partial answer").arrayBuffer());
  let started = false;
  t.mock.method(globalThis, "fetch", async () => new Response(new ReadableStream({
    pull(controller) {
      if (started) {
        controller.error(new Error("Provider connection closed"));
        return;
      }
      started = true;
      controller.enqueue(bytes);
    },
  }), { headers: { "content-type": "text/event-stream" } }));

  const response = await POST(chatRequest());
  assert.equal(response.status, 200);
  assert.match(await response.text(), /^Partial answer\n\nMy reply was interrupted/);
});
