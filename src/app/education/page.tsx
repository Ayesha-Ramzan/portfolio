import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Education from "@/components/Education";
import PageCta from "@/components/PageCta";
import PageShell from "@/components/PageShell";
import { certificates, education, profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Education",
  description: "Ayesha Ramzan's studies: Computer Science at the University of the Punjab and Agentic AI at UMT, plus her certificates.",
};

export default function EducationPage() {
  return (
    <PageShell>
      <Education />
      <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8">
        <p className="eyebrow-head">Programmes</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {education.map((e) => (
            <article key={e.school} className="card p-7">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-iris/15 font-mono text-sm font-bold text-iris">{e.short}</span>
                <span className="chip !text-iris">● {e.status}</span>
              </div>
              <h2 className="mt-6 font-display text-2xl font-bold leading-tight">{e.school}</h2>
              <p className="mt-1 text-lg">{e.program}</p>
              <p className="mt-1 font-mono text-xs uppercase tracking-widest text-muted">{e.period ?? e.year}</p>
              <p className="mt-5 text-muted">{e.note}</p>
            </article>
          ))}
        </div>

        <div className="mt-20 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow-head">Alongside the degree</p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.05] tracking-tight">{certificates.length} certificates, earned on the way</h2>
          </div>
          <Link href="/certificates" className="inline-flex items-center gap-2 font-semibold text-iris hover:underline">
            See them all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {certificates.map((c) => (
            <li key={c.title} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <span className="font-medium">{c.title}</span>
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                {c.platform}
                {c.date ? ` · ${c.date}` : ""}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-16 card p-7">
          <p className="eyebrow-head">Learning next</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.learning.map((l) => (
              <span key={l} className="rounded-full border border-azure/40 bg-azure/10 px-4 py-1.5 text-sm font-medium">{l}</span>
            ))}
          </div>
        </div>
      </section>
      <PageCta />
    </PageShell>
  );
}
