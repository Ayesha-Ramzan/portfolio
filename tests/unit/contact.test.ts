import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "@/app/api/contact/route";
import { profile } from "@/data/profile";

const id = "d04a8969-c474-4eab-9958-10bf9349bd92";
const fields = {
  name: " QA & Co ",
  email: "qa@example.test",
  reason: "Web app",
  budget: "$4k+",
  subject: "",
  message: "Hi! Can we discuss A&B?",
};

function contactRequest(overrides = {}) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": id },
    body: JSON.stringify({ ...fields, ...overrides }),
  });
}

test("contact sends to the portfolio inbox and uses the visitor email for replies", async (t) => {
  t.mock.method(console, "error", () => {});
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.CONTACT_FROM_EMAIL;
  process.env.RESEND_API_KEY = "qa-only-key";
  process.env.CONTACT_FROM_EMAIL = "contact@example.test";
  t.after(() => {
    if (apiKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = apiKey;
    if (sender === undefined) delete process.env.CONTACT_FROM_EMAIL;
    else process.env.CONTACT_FROM_EMAIL = sender;
  });

  const provider = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test-email" }));

  assert.equal((await POST(contactRequest({ email: "qa@example.test,other@example.test" }))).status, 400);
  assert.equal((await POST(contactRequest({ message: "   " }))).status, 400);
  assert.equal(provider.mock.callCount(), 0);
  assert.equal((await POST(contactRequest({ to: "other@example.test" }))).status, 204);
  const [url, init] = provider.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.equal(url, "https://api.resend.com/emails");
  const headers = new Headers(init.headers);
  assert.equal(headers.get("authorization"), "Bearer qa-only-key");
  assert.equal(headers.get("idempotency-key"), `portfolio-contact/${id}`);
  assert.deepEqual(JSON.parse(String(init.body)), {
    from: "contact@example.test",
    to: [profile.email],
    reply_to: fields.email,
    subject: "New project: Web app",
    text: "Name: QA & Co\nEmail: qa@example.test\nReason: Web app\nBudget: $4k+\n\nHi! Can we discuss A&B?",
  });

  provider.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  assert.equal((await POST(contactRequest())).status, 502);
  delete process.env.RESEND_API_KEY;
  assert.equal((await POST(contactRequest())).status, 503);
  assert.equal(provider.mock.callCount(), 2);
});
