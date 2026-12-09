import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GithubIcon } from "@/components/BrandIcons";
import PageShell from "@/components/PageShell";
import ProjectList from "@/components/ProjectList";
import SkillIcon from "@/components/SkillIcon";
import { projectsInOrder } from "@/data/profile";

const find = (slug: string) => projectsInOrder.find((p) => p.slug === slug);

export function generateStaticParams() {
  return projectsInOrder.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.blurb,
    openGraph: { title: p.name, description: p.blurb, images: p.image ? [p.image] : undefined },
  };
}

/** Page frame stays static (instant navigations); the project itself streams in from the URL. */
export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <PageShell>
      <Suspense fallback={<div className="mx-auto h-[80svh] max-w-[90rem] px-5 sm:px-8" aria-busy="true" />}>
        <ProjectDetail params={params} />
      </Suspense>
    </PageShell>
  );
}

async function ProjectDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = find(slug);
  if (!p) notFound();

  const i = projectsInOrder.indexOf(p);
  const next = projectsInOrder[(i + 1) % projectsInOrder.length];
  const prev = projectsInOrder[(i - 1 + projectsInOrder.length) % projectsInOrder.length];
  const related = projectsInOrder.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 3);
  const host = p.live ? new URL(p.live).host : "";

  return (
    <>
      <article className="mx-auto max-w-[90rem] px-5 sm:px-8">
        <Link href="/projects" className="eyebrow-head inline-flex items-center gap-2 !text-[0.62rem] !text-muted transition hover:!text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> All projects
        </Link>

        <header className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-iris">
              {p.kind} · {p.year}
            </p>
            <h1 className="mt-3 font-display text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[0.95] tracking-tight">{p.name}</h1>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted">{p.blurb}</p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            {p.live && (
              <a href={p.live} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-4 rounded-full bg-cta py-2 pl-6 pr-2 font-semibold text-cta-ink transition hover:-translate-y-0.5">
                Open live site
                <span className="grid h-9 w-9 place-items-center rounded-full bg-cta-ink text-cta transition group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            )}
            {p.code ? (
              <a href={p.code} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-full border border-line-2 px-6 py-3.5 font-semibold transition hover:border-iris">
                <GithubIcon className="h-4 w-4" /> Source code
              </a>
            ) : (
              <span className="inline-flex items-center gap-3 rounded-full border border-dashed border-line-2 px-6 py-3.5 text-sm text-muted">
                <Lock className="h-4 w-4" /> Private repository
              </span>
            )}
          </div>
        </header>

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {[
            ["Category", p.category],
            ["Year", p.year],
            ["Status", p.status ?? (p.live ? "Live" : "Built")],
            ["Where", host || (p.code ? "GitHub" : "Private")],
          ].map(([k, v]) => (
            <div key={k} className="bg-bg p-5">
              <dt className="eyebrow !text-[0.58rem]">{k}</dt>
              <dd className="mt-1 truncate font-display text-lg font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        {p.image && (
          <figure className="mt-12 overflow-hidden rounded-3xl border border-line-2 bg-surface shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)]">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 truncate rounded-md bg-bg px-3 py-1 font-mono text-[0.65rem] text-muted">{host || `${p.slug}.local`}</span>
            </div>
            <div className="relative aspect-[16/9] bg-[#f4f4f1]">
              <Image src={p.image} alt={`${p.name} screenshot`} fill priority sizes="(min-width: 1440px) 88rem, 100vw" className="object-contain" />
            </div>
          </figure>
        )}

        {p.video && (
          <figure className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl border border-line-2 bg-black shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)]">
            <video src={p.video} autoPlay muted loop playsInline controls className="h-auto w-full" aria-label={`${p.name} in action`} />
            <figcaption className="border-t border-white/10 bg-[#1d242c] px-4 py-2.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-white/60">In action · screen recording</figcaption>
          </figure>
        )}

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <section>
            <h2 className="eyebrow-head">Built with</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {p.stack.map((s) => (
                <li key={s} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface/60 px-4 py-2.5">
                  <SkillIcon name={s} className="h-5 w-5" />
                  <span className="font-medium">{s}</span>
                </li>
              ))}
            </ul>
          </section>
          {p.highlights?.length ? (
            <section>
              <h2 className="eyebrow-head">Highlights</h2>
              <ul className="mt-5 space-y-3">
                {p.highlights.map((h, k) => (
                  <li key={h} className="flex gap-4 border-b border-line pb-3">
                    <span className="font-mono text-xs text-iris">{String(k + 1).padStart(2, "0")}</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <nav className="mt-20 grid gap-4 border-t border-line pt-8 sm:grid-cols-2" aria-label="More projects">
          <Link href={`/projects/${prev.slug}`} className="group rounded-2xl border border-line p-5 transition hover:border-iris">
            <span className="eyebrow flex items-center gap-2 !text-[0.58rem]">
              <ArrowLeft className="h-3 w-3" /> Previous
            </span>
            <span className="mt-2 block font-display text-2xl font-bold">{prev.name}</span>
          </Link>
          <Link href={`/projects/${next.slug}`} className="group rounded-2xl border border-line p-5 text-right transition hover:border-iris">
            <span className="eyebrow flex items-center justify-end gap-2 !text-[0.58rem]">
              Next <ArrowRight className="h-3 w-3" />
            </span>
            <span className="mt-2 block font-display text-2xl font-bold">{next.name}</span>
          </Link>
        </nav>

        {related.length > 0 && (
          <section className="mt-20 pb-24">
            <h2 className="eyebrow-head mb-6">More {p.category.toLowerCase()}</h2>
            <ProjectList list={related} />
          </section>
        )}
      </article>
    </>
  );
}
