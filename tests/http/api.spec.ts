import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { profile, projectsInOrder } from "../../src/data/profile";
import { sections } from "../../src/lib/sections";

test("public routes and all published project details respond successfully", async ({ request }) => {
  const paths = ["/", ...sections.map(({ href }) => href), "/privacy", "/terms"];
  for (const path of paths) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  for (const { slug, name } of projectsInOrder) {
    const response = await request.get(`/projects/${slug}`);
    expect(response.status(), slug).toBe(200);
    expect(await response.text()).toContain(name.replaceAll("&", "&amp;"));
  }
});

test("unknown pages, projects and APIs return 404", async ({ request }) => {
  for (const path of ["/missing-qa-page", "/projects/missing-qa-project", "/api/missing-qa-route"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("public chat returns a plain-text offline answer and rejects unsupported methods", async ({ request }) => {
  const response = await request.post("/api/chat", {
    headers: { "x-forwarded-for": "192.0.2.1" },
    data: { messages: [{ role: "user", text: "How can I contact Ayesha?" }] },
  });
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.text()).toContain(profile.email);
  expect((await request.get("/api/chat")).status()).toBe(405);
});

test("chat rejects invalid JSON, invalid messages and oversized bodies", async ({ request }) => {
  const headers = { "content-type": "application/json", "x-forwarded-for": "192.0.2.2" };
  const bodies = [
    "{",
    "null",
    JSON.stringify({ messages: [] }),
    JSON.stringify({ messages: [{ role: "assistant", text: "Hello" }] }),
    JSON.stringify({ messages: [{ role: "user", text: 42 }] }),
    JSON.stringify({ messages: [{ role: "user", text: "   " }] }),
  ];
  const statuses: number[] = [];
  for (const data of bodies) {
    const response = await request.post("/api/chat", { headers, data });
    statuses.push(response.status());
  }
  expect(statuses).toEqual(bodies.map(() => 400));
  const oversized = await request.post("/api/chat", {
    headers,
    data: { messages: [{ role: "user", text: "a".repeat(70_000) }] },
  });
  expect(oversized.status()).toBe(413);
});

test("chat rate limit sends 429 and a retry interval", async ({ request }) => {
  const data = { messages: [{ role: "user", text: "Hello" }] };
  const headers = { "x-forwarded-for": "192.0.2.3" };
  for (let i = 0; i < 12; i++) {
    expect((await request.post("/api/chat", { headers, data })).status()).toBe(200);
  }
  const rejected = await request.post("/api/chat", { headers, data });
  expect(rejected.status()).toBe(429);
  expect(Number(rejected.headers()["retry-after"])).toBeGreaterThan(0);
  expect(await rejected.text()).toMatch(/wait/i);
  expect((await request.post("/api/chat", { headers: { "x-forwarded-for": "192.0.2.4" }, data })).status()).toBe(200);
});

test("contact rejects malformed data and reports unavailable mail configuration", async ({ request }) => {
  const uri = "/api/contact";
  const headers = { "content-type": "application/json", "idempotency-key": randomUUID() };
  const data = {
    name: "Contact QA",
    email: "qa@example.test",
    reason: "",
    budget: "Not sure yet",
    subject: "",
    message: "Hello",
  };
  expect((await request.get(uri)).status()).toBe(405);
  expect((await request.post(uri, { headers, data: "{" })).status()).toBe(400);
  expect((await request.post(uri, { headers, data: { ...data, message: "a".repeat(40_000) } })).status()).toBe(413);
  const missing = await request.post(uri, { headers, data });
  expect(missing.status()).toBe(503);
  expect(await missing.json()).toHaveProperty("error", expect.stringContaining("temporarily unavailable"));
});
