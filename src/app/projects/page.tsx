import type { Metadata } from "next";
import PageShell, { PageHead } from "@/components/PageShell";
import ProjectsIndex from "@/components/ProjectsIndex";
import { projects } from "@/data/profile";

export const metadata: Metadata = {
  title: "Projects",
  description: "Every project Ayesha Ramzan has built: AI agents, WhatsApp automation, developer tools, web apps and client work.",
};

export default function ProjectsPage() {
  const live = projects.filter((p) => p.live).length;
  const open = projects.filter((p) => p.code).length;
  return (
    <PageShell>
      <PageHead
        label="All work"
        title="Latest projects &"
        accent="technical explorations."
        deck="AI agents, automation, developer tools and web apps: what each one does, what it runs on and where to see it."
        aside={
          <div className="flex gap-8">
            {[
              [projects.length, "Projects"],
              [live, "Live"],
              [open, "Open source"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-4xl font-bold tabular-nums">{String(n).padStart(2, "0")}</p>
                <p className="eyebrow mt-1 !text-[0.58rem]">{l}</p>
              </div>
            ))}
          </div>
        }
      />
      <ProjectsIndex />
    </PageShell>
  );
}
