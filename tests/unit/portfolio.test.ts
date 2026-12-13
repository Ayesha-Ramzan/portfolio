import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { assistant, certificates, profile, projects, projectsInOrder } from "@/data/profile";
import { buildSystemPrompt, fallbackAnswer } from "@/lib/knowledge";
import { projectsForService, projectsForSkill } from "@/lib/match";

test("fallback uses the published greeting, contact details, and portfolio facts", () => {
  assert.equal(fallbackAnswer("Salam!"), assistant.greeting);
  assert.ok(fallbackAnswer("How can I hire her?").includes(profile.email));
  assert.match(fallbackAnswer("What's her tech stack?"), /FastAPI/);
  assert.ok(fallbackAnswer("What certificates does she have?").includes(String(certificates.length)));
  assert.ok(fallbackAnswer("What is the weather?").includes(profile.email));
});

test("assistant prompt includes portfolio facts and the supported reply languages", () => {
  const prompt = buildSystemPrompt();
  for (const fact of [profile.name, profile.email, projects[0].name, certificates[0].title, "Roman Urdu"]) {
    assert.ok(prompt.includes(fact), fact);
  }
});

test("skill and service matches follow showcase order", () => {
  const reactProjects = projectsForSkill("React");
  assert.ok(reactProjects.some((project) => project.slug === "agent-theatre"));
  assert.deepEqual(reactProjects, projectsInOrder.filter((project) => reactProjects.includes(project)));
  assert.ok(projectsForService("WhatsApp Automation").some((project) => project.slug === "whatsapp-order-bot"));
  assert.deepEqual(projectsForSkill(""), []);
  assert.deepEqual(projectsForSkill("!!!"), []);
  assert.deepEqual(projectsForSkill("constructor"), []);
  assert.deepEqual(projectsForService("constructor"), []);
});

test("all published projects have unique routes and all referenced local media exists", async () => {
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length);
  assert.equal(projectsInOrder.length, projects.length);
  const paths = [...projects.flatMap(({ image, video }) => [image, video]), ...certificates.map(({ image }) => image)];
  for (const path of paths) {
    if (path?.startsWith("/")) await access(`public${path}`);
  }
});
