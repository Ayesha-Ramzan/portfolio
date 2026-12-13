import { projectsInOrder, type Project } from "@/data/profile";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const text = (p: Project) => `${p.name} ${p.kind} ${p.blurb} ${p.stack.join(" ")} ${(p.highlights ?? []).join(" ")}`;

/** Skills whose name never appears in a stack list, matched by what the projects actually do. */
const skillRules: Record<string, (p: Project) => boolean> = {
  agenticai: (p) => p.category === "AI & Agents" || /\bagents?\b|orchestrat|autonom/i.test(text(p)),
  gemini: (p) => /gemini/i.test(text(p)),
  openai: (p) => /openai|\bgpt|\bllm/i.test(text(p)),
  mcp: (p) => /\bmcp\b/i.test(text(p)),
  voicespeech: (p) => /voice|speech|wake.?word|\btts\b|\bstt\b|audio/i.test(text(p)),
  vercel: (p) => !!p.live?.includes("vercel.app"),
  linux: (p) => /linux|desktop|tray|terminal|\bcli\b/i.test(text(p)),
  gitgithub: (p) => !!p.code,
  securitybasics: (p) => /security|privacy|isolation|\bauth|tenant|csp/i.test(text(p)),
  pytest: (p) => /pytest/i.test(text(p)),
  playwright: (p) => /playwright/i.test(text(p)),
};

/** Projects that use (or show off) a skill, favourites first. */
export function projectsForSkill(skill: string): Project[] {
  const k = norm(skill);
  if (!k) return [];
  const rule = Object.hasOwn(skillRules, k) ? skillRules[k] : undefined;
  return projectsInOrder.filter((p) =>
    rule ? rule(p) : p.stack.some((s) => norm(s).startsWith(k) || k.startsWith(norm(s))) || new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text(p)),
  );
}

/** Projects that are examples of a service, favourites first. */
const serviceRules: Record<string, (p: Project) => boolean> = {
  "Agentic AI & Workflows": (p) => p.category === "AI & Agents" || /\bagents?\b|orchestrat/i.test(text(p)),
  "Chatbots & LLM Integration": (p) => /chat|bot|assistant|\bllm|gemini|openai/i.test(text(p)),
  "WhatsApp Automation": (p) => /whatsapp/i.test(text(p)),
  "Full-Stack Web Apps": (p) => p.category === "Web Apps" || p.category === "Client Work" || /next\.js|react/i.test(p.stack.join(" ")),
  "Python Backends & APIs": (p) => /python|fastapi|flask|sqlalchemy/i.test(p.stack.join(" ")),
  "Voice Assistants": (p) => /voice|speech|wake.?word/i.test(text(p)),
};

export function projectsForService(title: string): Project[] {
  return Object.hasOwn(serviceRules, title) ? projectsInOrder.filter(serviceRules[title]) : [];
}

