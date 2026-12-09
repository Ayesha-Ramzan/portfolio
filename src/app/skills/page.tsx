import type { Metadata } from "next";
import PageCta from "@/components/PageCta";
import PageShell from "@/components/PageShell";
import Skills from "@/components/Skills";
import SkillsMatrix from "@/components/SkillsMatrix";

export const metadata: Metadata = {
  title: "Skills",
  description: "The tools Ayesha Ramzan builds with: agentic AI, Python, FastAPI, Next.js, React, PostgreSQL and more, with the projects that use them.",
};

export default function SkillsPage() {
  return (
    <PageShell>
      <Skills />
      <SkillsMatrix />
      <PageCta />
    </PageShell>
  );
}
