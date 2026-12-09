import type { Metadata } from "next";
import Experience from "@/components/Experience";
import PageCta from "@/components/PageCta";
import PageShell from "@/components/PageShell";
import SkillIcon from "@/components/SkillIcon";
import { experience } from "@/data/profile";

export const metadata: Metadata = {
  title: "Experience",
  description: "Where Ayesha Ramzan works: developer at Gobind Trades on GTOS, and freelance AI and full-stack projects.",
};

export default function ExperiencePage() {
  return (
    <PageShell>
      <Experience />
      <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8">
        <p className="eyebrow-head">Every role</p>
        <div className="mt-8 space-y-6">
          {experience.map((e) => (
            <article key={e.company + e.role} className="card grid gap-8 p-7 md:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-iris">
                  {e.period}
                  {e.current ? " · now" : ""}
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-tight">{e.role}</h2>
                <p className="mt-1 text-lg">{e.company}</p>
                <p className="text-sm text-muted">{e.type}</p>
                {e.link && (
                  <a href={e.link} target="_blank" rel="noreferrer" className="mt-5 inline-block font-semibold text-iris hover:underline">
                    See it live ↗
                  </a>
                )}
              </div>
              <div>
                <p className="text-ink/85">{e.summary}</p>
                <ul className="mt-5 space-y-3">
                  {e.points.map((pt, i) => (
                    <li key={pt} className="flex gap-4 border-b border-line pb-3">
                      <span className="font-mono text-xs text-iris">{String(i + 1).padStart(2, "0")}</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  {e.stack.map((s) => (
                    <span key={s} className="flex items-center gap-2 rounded-lg border border-line bg-surface/60 px-3 py-1.5 text-sm">
                      <SkillIcon name={s} className="h-4 w-4" /> {s}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <PageCta />
    </PageShell>
  );
}
