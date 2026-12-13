"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { projectsForService } from "@/lib/match";
import { useEffect, useRef, useState } from "react";
import { faqs, process, services } from "@/data/profile";
import { sfx } from "@/lib/prefs";
import { Accent, Reveal, Section, SectionHead } from "./ui";

const stacks: string[][] = [
  ["OpenAI", "Gemini", "MCP", "Python"],
  ["OpenAI", "Gemini", "FastAPI", "Next.js"],
  ["Baileys", "Cloud API", "JazzCash", "Node.js"],
  ["Next.js", "React", "TypeScript", "Tailwind"],
  ["FastAPI", "PostgreSQL", "SQLAlchemy", "pytest"],
  ["Wake word", "STT", "TTS", "Python"],
];

const cardClass = "flex flex-col overflow-hidden rounded-3xl border border-line-2 bg-gradient-to-br from-raise to-surface p-6 sm:p-9";

function CardBody({ index }: { index: number }) {
  const s = services[index];
  return (
    <>
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-iris/15 blur-3xl" />
                <span aria-hidden className="pointer-events-none absolute -bottom-6 right-4 font-display text-[9rem] font-bold leading-none text-ghost" style={{ WebkitTextStroke: "1px var(--line)" }}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="relative font-mono text-[0.58rem] uppercase tracking-[0.2em] text-iris">
                  {String(index + 1).padStart(2, "0")} · {s.tag}
                </p>
                <h3 className="relative mt-3 font-display text-[clamp(1.8rem,3.6vw,2.8rem)] font-bold tracking-tight">{s.title}</h3>
                <p className="relative mt-3 max-w-lg text-muted">{s.text}</p>
                <ul className="relative mt-6 grid gap-x-8 gap-y-3 border-t border-line pt-5 sm:grid-cols-2">
                  {s.chips.map((c, k) => (
                    <li key={c} className="flex gap-3 text-sm">
                      <span className="font-mono text-[0.6rem] text-iris">{String(k + 1).padStart(2, "0")}</span>
                      {c}
                    </li>
                  ))}
                </ul>
                {projectsForService(s.title).length > 0 && (
                  <div className="relative mt-6">
                    <p className="font-mono text-[0.55rem] font-semibold uppercase tracking-[0.2em] text-muted">Built this way · {String(projectsForService(s.title).length).padStart(2, "0")} projects</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {projectsForService(s.title)
                        .slice(0, 5)
                        .map((p) => (
                          <Link key={p.slug} href={`/projects/${p.slug}`} className="group flex items-center gap-2 rounded-xl border border-line bg-bg/60 py-1 pl-1 pr-3 text-xs font-medium transition hover:border-iris hover:text-iris">
                            {p.image ? (
                              <span className="relative h-7 w-10 overflow-hidden rounded-lg border border-line">
                                <Image src={p.image} alt="" fill sizes="40px" className="object-cover object-top transition group-hover:scale-110" />
                              </span>
                            ) : (
                              <span className="grid h-7 w-10 place-items-center rounded-lg bg-iris/15 font-mono text-[0.55rem] font-bold text-iris">{p.name.slice(0, 2)}</span>
                            )}
                            {p.name}
                          </Link>
                        ))}
                    </div>
                  </div>
                )}
                <div className="relative mt-auto pt-6">
                  <div className="flex flex-wrap gap-1.5">
                    {(stacks[index] ?? []).map((t) => (
                      <span key={t} className="chip !text-[0.55rem]">{t}</span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href="/contact" className="btn-light px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                      Start a project <ArrowRight className="h-3 w-3" />
                    </a>
                    <button onClick={() => window.dispatchEvent(new Event("open-aira"))} className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                      Ask Aira about it
                    </button>
                  </div>
                </div>
    </>
  );
}

function Pinned() {
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  const n = services.length;
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    if (i !== active) {
      setActive(i);
      sfx("tick");
    }
  });
  const jump = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * ((i + 0.5) / n), behavior: "smooth" });
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r || r.top > 0 || r.bottom < window.innerHeight) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      jump(e.key === "ArrowDown" ? Math.min(n - 1, active + 1) : Math.max(0, active - 1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  const s = services[active];

  return (
    <div ref={wrap} style={{ height: `${n * 70 + 30}vh` }} className="relative hidden sm:block">
      <div className="sticky top-0 flex h-[100svh] items-center py-24">
        <div className="grid w-full gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center">
          <div>
            <p className="eyebrow !text-[0.58rem]">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · Scroll, use ↑ ↓ or pick one
            </p>
            <ul className="relative mt-5 border-l border-line">
              <motion.span
                className="absolute -left-px w-0.5 bg-iris"
                animate={{ top: `${(active / n) * 100}%`, height: `${100 / n}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
              />
              {services.map((x, i) => (
                <li key={x.title}>
                  <button onClick={() => jump(i)} className="flex w-full items-center gap-4 py-2 pl-5 text-left">
                    <span className={`font-mono text-[0.6rem] ${i === active ? "text-iris" : "text-faint"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`font-display text-[clamp(1.1rem,2vw,1.7rem)] font-semibold tracking-tight transition-all duration-500 ${i === active ? "translate-x-1 text-ink" : "text-muted/80 hover:text-ink"}`}>
                      {x.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative h-[34rem] sm:h-[33rem]">
            <AnimatePresence mode="popLayout">
              <motion.article
                key={s.title}
                initial={{ opacity: 0, y: 60, rotateX: -8 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -60, scale: 0.96 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute inset-0 ${cardClass}`}
              >
                <CardBody index={active} />
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Services() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      <section id="services" className="relative mx-auto max-w-[90rem] px-5 pt-24 sm:px-8 md:pt-32">
        <SectionHead sid="services" title="What I" accent="deliver." deck={`${services.length} ways to work together — each one backed by the skills above.`} />
        <Pinned />
        {/* phones: every service in full, no pinning, so nothing gets squeezed */}
        <div className="mt-10 space-y-4 sm:hidden">
          {services.map((x, i) => (
            <article key={x.title} className={`relative ${cardClass}`}>
              <CardBody index={i} />
            </article>
          ))}
        </div>
      </section>

      <Section id="process">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-4"><span className="text-iris">→</span> — How I work</p>
            <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Clear steps, <Accent>no surprises.</Accent>
            </h2>
            <ol className="mt-10 space-y-4">
              {process.map((p, i) => (
                <Reveal key={p.title} delay={i * 0.06} className="card flex gap-5 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-iris/40 bg-iris/10 font-mono text-sm text-iris">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{p.title}</p>
                    <p className="mt-1 text-sm text-muted">{p.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
          <div>
            <p className="eyebrow mb-4"><span className="text-iris">FAQ</span> — Before you ask</p>
            <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Questions, <Accent>answered.</Accent>
            </h2>
            <div className="mt-10 space-y-3">
              {faqs.map((f, i) => (
                <div key={f.q} className="card overflow-hidden">
                  <button
                    onClick={() => setOpen(open === i ? null : i)}
                    aria-expanded={open === i}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold"
                  >
                    {f.q}
                    <Plus className={`h-5 w-5 shrink-0 text-iris transition ${open === i ? "rotate-45" : ""}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open === i && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 text-sm leading-relaxed text-muted"
                      >
                        <span className="block pb-5">{f.a}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              <button
                onClick={() => window.dispatchEvent(new Event("open-aira"))}
                className="w-full rounded-xl border border-dashed border-iris/40 p-4 text-sm text-iris transition hover:bg-iris/10"
              >
                Still curious? Ask Aira, my AI assistant →
              </button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
