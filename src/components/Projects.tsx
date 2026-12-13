"use client";

import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowRight, ArrowUpRight, Bot, Briefcase, Globe, LayoutGrid, TerminalSquare } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { projects, projectsInOrder, type Project, type ProjectCategory } from "@/data/profile";
import { sfx } from "@/lib/prefs";
import { GithubIcon } from "./BrandIcons";
import SkillIcon from "./SkillIcon";
import ProjectList from "./ProjectList";
import { SectionHead } from "./ui";

const icons: Record<ProjectCategory, typeof Bot> = {
  "AI & Agents": Bot,
  "Developer Tools": TerminalSquare,
  "Web Apps": LayoutGrid,
  "Client Work": Briefcase,
};
const tones = ["from-[#557a93] to-[#2b3540]", "from-[#d8c3a5] to-[#a68c66]", "from-[#2b3540] to-[#1d242c]", "from-[#8fb3cb] to-[#557a93]"];

function ProjIcon({ p, size = "h-11 w-11" }: { p: Project; size?: string }) {
  const Icon = icons[p.category];
  if (p.image)
    return (
      <span className={`relative shrink-0 overflow-hidden rounded-xl border border-line ${size}`}>
        <Image src={p.image} alt="" fill sizes="48px" className="object-cover object-top" />
      </span>
    );
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white ${tones[p.name.length % tones.length]} ${size}`}>
      <Icon className="h-5 w-5" />
    </span>
  );
}

function Spotlight({ list }: { list: Project[] }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-30% 0px -30% 0px" });
  const p = list[i];
  const host = (u?: string) => (u ? new URL(u).host.replace(/^www\./, "") : "localhost");

  const tabs = (compact = false) =>
    list.map((f, k) => (
      <button
        key={f.slug}
        onClick={() => {
          setI(k);
          sfx("click");
          if (compact) ref.current?.scrollIntoView({ behavior: "smooth" });
        }}
        className={`relative flex min-w-0 items-center gap-3 rounded-xl px-3 py-2 text-left transition ${k === i ? "" : "opacity-60 hover:opacity-100"}`}
      >
        {k === i && <motion.span layoutId={compact ? "pjf" : "pjt"} className="absolute inset-0 rounded-xl border border-line-2 bg-raise" />}
        <span className={`relative ${compact ? "" : "hidden sm:block"}`}>
          <ProjIcon p={f} size={compact ? "h-6 w-6" : "h-9 w-9"} />
        </span>
        {compact ? (
          <span className={`relative whitespace-nowrap font-mono text-[0.6rem] uppercase tracking-wider ${k === i ? "text-iris" : ""}`}>{f.name}</span>
        ) : (
          <span className="relative min-w-0">
            <span className="block font-display text-base font-semibold leading-tight sm:truncate sm:text-lg">{f.name}</span>
            <span className="mt-1 block font-mono text-[0.52rem] sm:truncate uppercase tracking-widest text-muted">{f.kind} · {f.year}</span>
          </span>
        )}
      </button>
    ));

  return (
    <div ref={ref} className="mt-28">
      <p className="eyebrow flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-iris" /> Spotlight — the full build, screen by screen
      </p>
      <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-line p-1.5 sm:grid-cols-3 lg:grid-cols-5">{tabs()}</div>

      {/* floating tab bar while the spotlight is on screen */}
      <AnimatePresence>
        {inView && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="panel fixed left-1/2 top-[84px] z-[45] hidden max-w-[calc(100vw-2rem)] -translate-x-1/2 gap-1 overflow-x-auto rounded-full p-1 md:flex"
          >
            {tabs(true)}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.article key={p.slug} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="relative mt-10">
          <p aria-hidden className="pointer-events-none select-none truncate font-display text-[clamp(4rem,13vw,12rem)] font-bold leading-none tracking-tighter text-ghost" style={{ WebkitTextStroke: "1px var(--line)" }}>
            {p.name}
          </p>
          <div className="relative -mt-[clamp(1.5rem,5vw,4.5rem)] grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="flex flex-wrap items-center gap-2 font-mono text-[0.58rem] uppercase tracking-widest text-muted">
                <ProjIcon p={p} size="h-7 w-7" /> {p.year} · {p.kind} · {p.stack.slice(0, 3).join(" + ")}
              </p>
              <h3 className="mt-5 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-[1.08] tracking-tight">{p.blurb}</h3>
              <div className="mt-7 flex flex-wrap gap-3">
                {p.code && (
                  <a href={p.code} target="_blank" rel="noreferrer" className="btn-go px-4 py-2 font-mono text-[0.62rem] uppercase tracking-wider">
                    <GithubIcon className="h-3.5 w-3.5" /> Source
                  </a>
                )}
                {p.live && (
                  <a href={p.live} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 font-mono text-[0.62rem] uppercase tracking-wider">
                    <Globe className="h-3.5 w-3.5" /> Live site
                  </a>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line-2 bg-surface shadow-[0_40px_80px_-40px_var(--shadow)]">
              <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
                <span className="flex gap-1.5">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                    <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 truncate rounded-md bg-bg px-3 py-1 text-center font-mono text-[0.6rem] text-muted">{host(p.live ?? p.code)}</span>
              </div>
              <div className={`relative bg-bg ${p.image ? "" : "aspect-[16/10]"}`}>
                {p.image ? (
                  <motion.div initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.2 }} >
                    {/* natural ratio: the whole screenshot, served as the original file */}
                    <Image src={p.image} alt={`${p.name} screenshot`} width={1400} height={875} unoptimized className="block h-auto w-full" />
                  </motion.div>
                ) : (
                  <div className="grid h-full place-items-center">
                    <ProjIcon p={p} size="h-20 w-20" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
            {[
              [String(p.stack.length), "Tools in the stack"],
              [String(p.highlights?.length ?? 0).padStart(2, "0"), "Headline features"],
              [p.year, "Built"],
              [p.status ?? (p.live ? "Live" : "Open source"), "Status"],
            ].map(([v, l]) => (
              <div key={l} className="bg-bg p-5">
                <p className="font-display text-3xl font-semibold">{v}</p>
                <p className="eyebrow mt-1 !text-[0.55rem]">{l}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[18rem_1fr]">
            <div className="space-y-8">
              <div>
                <p className="eyebrow !text-[0.55rem]">Stack</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs">
                      <SkillIcon name={s} className="h-3.5 w-3.5 !rounded-sm !border-0 !text-[0.45rem]" /> {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow !text-[0.55rem]">Read & verify</p>
                <div className="mt-3 divide-y divide-line rounded-xl border border-line">
                  {p.code && (
                    <a href={p.code} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-2.5 text-sm hover:text-iris">
                      <GithubIcon className="h-3.5 w-3.5" /> Source on GitHub <ArrowUpRight className="ml-auto h-3.5 w-3.5" />
                    </a>
                  )}
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-2.5 text-sm hover:text-iris">
                      <Globe className="h-3.5 w-3.5" /> Open the live app <ArrowUpRight className="ml-auto h-3.5 w-3.5" />
                    </a>
                  )}
                  {!p.code && !p.live && <p className="px-3 py-2.5 text-sm text-muted">Private client build — screens on request.</p>}
                </div>
              </div>
            </div>
            <ol className="space-y-5">
              {(p.highlights ?? [p.blurb]).map((h, k) => (
                <motion.li key={h} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + k * 0.08 }} className="flex gap-5 border-b border-line pb-5">
                  <span className="font-mono text-xs text-iris">{String(k + 1).padStart(2, "0")}</span>
                  <span className="text-lg leading-snug">{h}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

export default function Projects() {
  const spot = projectsInOrder.filter((p) => p.featured).slice(0, 6);

  return (
    <section id="projects" className="relative mx-auto max-w-[90rem] px-5 py-24 sm:px-8 md:py-32">
      <div className="pointer-events-none absolute -left-40 top-40 h-[30rem] w-[30rem] rounded-full bg-iris/[0.06] blur-3xl" />
      <SectionHead
        sid="projects"
        title="Built to"
        accent="ship."
        deck="Every project with the stack it was built on and where to see it running — AI agents, developer tools, web apps and client work."
        aside={<span className="font-display text-[clamp(5rem,12vw,10rem)] font-bold leading-none text-ghost" style={{ WebkitTextStroke: "1px var(--line)" }}>{projects.length}</span>}
      />
      <ProjectList list={projectsInOrder.slice(0, 6)} />
      <div className="mt-10 flex justify-end">
        <Link href="/projects" className="group inline-flex items-center gap-4 rounded-full border border-line-2 py-2 pl-6 pr-2 font-semibold transition hover:border-iris">
          All {projects.length} projects
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cta text-cta-ink transition group-hover:translate-x-1">
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>

      <Spotlight list={spot} />
    </section>
  );
}
