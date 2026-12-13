"use client";

import { AnimatePresence, motion, useInView, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { experience, projects } from "@/data/profile";
import { SectionHead } from "./ui";

const job = experience[0];

/* The GTOS features from the experience entry, one step each. Screens are illustrations, not captures. */
const steps = [
  { key: "clock", tag: "GPS geofence · on-site check", title: "Clock in on site", text: "Crews clock in from their phone, and only inside the site's GPS geofence — no buddy-punching from the car park.", color: "#557a93" },
  { key: "pick", tag: "Building → floor → task", title: "Pick the work", text: "Building, floor and task selection, so every hour lands on the right part of the job.", color: "#8a6c44" },
  { key: "tasks", tag: "Tasks workspace", title: "Work the list", text: "A tasks workspace where the day's work is tracked as it happens.", color: "#b39972" },
  { key: "review", tag: "Review & clock out", title: "Review, then clock out", text: "Before leaving, a review step summarises the shift, then the Clock Out flow closes it.", color: "#2b3540" },
  { key: "lang", tag: "English + Punjabi", title: "In their own language", text: "The employee app ships in English and Punjabi, so crews use it the way they speak.", color: "#557a93" },
  { key: "tests", tag: "Integration + end-to-end", title: "Covered by tests", text: "A shared Next.js + Fastify codebase, kept honest by integration and Playwright end-to-end tests.", color: "#8a6c44" },
];

function Screen({ k }: { k: string }) {
  switch (k) {
    case "clock":
      return (
        <div className="relative h-full">
          <div className="grid-bg absolute inset-0 opacity-70" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 240" aria-hidden>
            <path d="M0 160 L120 140 L200 180 L400 120" stroke="var(--line-2)" strokeWidth="6" fill="none" />
            <path d="M160 0 L180 240" stroke="var(--line-2)" strokeWidth="4" fill="none" />
            <rect x="215" y="60" width="90" height="60" rx="6" fill="var(--ghost)" stroke="var(--line-2)" />
          </svg>
          <div className="absolute left-[64%] top-[38%] -translate-x-1/2 -translate-y-1/2">
            <span className="ping-soft absolute -inset-10 rounded-full border border-iris/50" />
            <span className="absolute -inset-16 rounded-full border border-dashed border-iris/50 bg-iris/[0.06]" />
            <span className="bob relative block" style={{ animationDuration: "1.6s" }}>
              <MapPin className="h-8 w-8 fill-iris text-ink" />
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-line bg-surface/90 p-3 backdrop-blur">
            <div>
              <p className="font-mono text-[0.5rem] uppercase tracking-widest text-iris">● Inside site radius</p>
              <p className="text-sm font-medium">Block B · Site 03</p>
            </div>
            <span className="pulse rounded-lg bg-iris px-3 py-1.5 text-xs font-semibold text-[#ffffff]">
              Clock in
            </span>
          </div>
        </div>
      );
    case "pick":
      return (
        <div className="grid h-full grid-cols-3 gap-3 p-5">
          {[
            ["Building", ["Block A", "Block B", "Block C"], 1],
            ["Floor", ["Ground", "Level 1", "Level 2", "Level 3"], 2],
            ["Task", ["Framing", "Drywall", "Electrical", "Clean-up"], 1],
          ].map(([label, opts, on], c) => (
            <div key={label as string}>
              <p className="mb-2 font-mono text-[0.5rem] uppercase tracking-widest text-muted">{label as string}</p>
              <div className="space-y-1.5">
                {(opts as string[]).map((o, i) => (
                  <motion.div
                    key={o}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: c * 0.25 + i * 0.05 }}
                    className={`rounded-lg border px-2.5 py-2 text-xs ${i === on ? "border-azure bg-azure/15 text-ink" : "border-line text-muted"}`}
                  >
                    {o}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case "tasks":
      return (
        <div className="h-full p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Today · Level 2 · Drywall</p>
            <span className="font-mono text-[0.55rem] text-azure">3 / 5 done</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <motion.div initial={{ width: "0%" }} animate={{ width: "60%" }} transition={{ duration: 1.2 }} className="h-full bg-sand" />
          </div>
          <div className="mt-4 space-y-2">
            {["Hang boards, east wall", "Tape and first coat", "Fix corner beads", "Second coat", "Sand and inspect"].map((t, i) => (
              <motion.div key={t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 * i }} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2 text-xs">
                <span className={`grid h-4 w-4 place-items-center rounded ${i < 3 ? "bg-sand text-[#2b3540]" : "border border-line-2"}`}>{i < 3 && <Check className="h-3 w-3" />}</span>
                <span className={i < 3 ? "text-muted line-through" : ""}>{t}</span>
              </motion.div>
            ))}
          </div>
        </div>
      );
    case "review":
      return (
        <div className="grid h-full place-items-center p-5">
          <div className="w-full max-w-xs rounded-2xl border border-line bg-surface p-4">
            <p className="font-mono text-[0.5rem] uppercase tracking-widest text-azure">Shift review</p>
            {[
              ["Clocked in", "07:02"],
              ["Location", "Block B · L2"],
              ["Tasks done", "3 of 5"],
              ["Hours", "8h 14m"],
            ].map(([a, b], i) => (
              <motion.div key={a} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }} className="mt-2 flex justify-between border-b border-line pb-2 text-xs">
                <span className="text-muted">{a}</span>
                <span className="font-mono">{b}</span>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-4 rounded-lg bg-[#c99cff] py-2 text-center text-xs font-semibold text-[#1a0b2e]">
              Confirm & clock out
            </motion.div>
          </div>
        </div>
      );
    case "lang":
      return <LangScreen />;
    default:
      return (
        <div className="h-full bg-[#07090c] p-5 font-mono text-[0.68rem] leading-relaxed text-[#c8d0dc]">
          <p className="text-[#8b93a3]">$ npx playwright test</p>
          {["clock-in › blocks outside geofence", "clock-in › allows inside geofence", "tasks › select building, floor, task", "review › summarises the shift", "clock-out › closes the shift", "i18n › renders Punjabi"].map((t, i) => (
            <motion.p key={t} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 * i }}>
              <span className="text-iris">✓</span> {t}
            </motion.p>
          ))}
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }} className="mt-2 text-iris">
            6 passed
          </motion.p>
        </div>
      );
  }
}

function LangScreen() {
  const [pa, setPa] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  useEffect(() => {
    if (!seen) return; // only flip languages while the screen is visible
    const t = setInterval(() => setPa((v) => !v), 1800);
    return () => clearInterval(t);
  }, [seen]);
  return (
    <div ref={box} className="grid h-full place-items-center p-5">
      <div className="w-full max-w-xs rounded-2xl border border-line bg-surface p-4">
        <div className="flex rounded-full border border-line p-1 text-xs">
          {["English", "ਪੰਜਾਬੀ"].map((l, i) => (
            <span key={l} className={`flex-1 rounded-full py-1 text-center transition ${(i === 1) === pa ? "bg-iris font-semibold text-[#ffffff]" : "text-muted"}`}>
              {l}
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={String(pa)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mt-4 text-center">
            <p className="font-display text-2xl font-semibold">{pa ? "ਕੰਮ ਸ਼ੁਰੂ ਕਰੋ" : "Start work"}</p>
            <p className="mt-1 text-xs text-muted">{pa ? "ਪੰਜਾਬੀ" : "English"}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Step({ s, i, onActive }: { s: (typeof steps)[number]; i: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);
  return (
    <div ref={ref} className="relative flex min-h-[62vh] flex-col justify-center py-10 pl-12">
      <span
        className={`absolute left-[11px] top-1/2 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border font-mono text-[0.5rem] transition ${
          inView ? "border-transparent text-[#ffffff]" : "border-line-2 bg-bg text-muted"
        }`}
        style={inView ? { background: s.color, boxShadow: `0 0 18px ${s.color}` } : undefined}
      >
        {String(i + 1).padStart(2, "0")}
      </span>
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em]" style={{ color: s.color }}>
        {s.tag}
      </p>
      <h3 className={`mt-3 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold tracking-tight transition-opacity duration-500 ${inView ? "" : "opacity-70"}`}>{s.title}</h3>
      <p className={`mt-3 max-w-md text-muted transition-opacity duration-500 ${inView ? "" : "opacity-80"}`}>{s.text}</p>
      <div className="mt-6 overflow-hidden rounded-xl border border-line lg:hidden">
        <div className="aspect-[5/3] bg-bg">
          <Screen k={s.key} />
        </div>
      </div>
    </div>
  );
}

const calendar = projects.find((p) => p.slug === "motion-calendar");

export default function Experience() {
  const [active, setActive] = useState(0);
  const line = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ["start center", "end center"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const s = steps[active];

  return (
    <section id="experience" className="relative mx-auto max-w-[90rem] px-5 py-24 sm:px-8 md:py-32">
      <SectionHead sid="experience" title="Shipping inside a" accent="real team." deck={`${job.role} at ${job.company}: ${job.summary}`} />

      <div className="card flex flex-wrap items-center gap-x-10 gap-y-4 p-5">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-iris to-azure font-display text-xl font-bold text-white">GT</span>
        <div className="min-w-[10rem] flex-1">
          <p className="font-display text-xl font-semibold">{job.company}</p>
          <p className="font-mono text-[0.55rem] uppercase tracking-widest text-muted">GTOS · workforce platform</p>
        </div>
        <div>
          <p className="font-mono text-[0.52rem] uppercase tracking-widest text-muted">{job.type}</p>
          <p className="text-sm font-medium">{job.role}</p>
        </div>
        <div>
          <p className="font-mono text-[0.52rem] uppercase tracking-widest text-muted">Period</p>
          <p className="text-sm font-medium">{job.period}</p>
        </div>
        {job.link && (
          <a href={job.link} target="_blank" rel="noreferrer" className="rounded-full border border-iris/50 px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider text-iris transition hover:bg-iris/10">
            See it live <ArrowUpRight className="inline h-3 w-3" />
          </a>
        )}
      </div>

      {calendar && (
        <div className="card mt-4 grid items-center gap-6 p-4 sm:grid-cols-[16rem_1fr_auto] sm:p-5">
          <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-raise">
            <Image src={calendar.image!} alt={`${calendar.name} screenshot`} fill sizes="16rem" className="object-contain" />
          </span>
          <div>
            <p className="font-mono text-[0.55rem] uppercase tracking-widest text-muted">Also at {job.company}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{calendar.name}</p>
            <p className="mt-2 max-w-xl text-sm text-muted">{calendar.blurb}</p>
          </div>
          <a href={calendar.live} target="_blank" rel="noreferrer" className="justify-self-start rounded-full border border-iris/50 px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider text-iris transition hover:bg-iris/10">
            See it live <ArrowUpRight className="inline h-3 w-3" />
          </a>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div ref={line} className="relative">
          <span className="absolute bottom-0 left-[11px] top-0 w-px bg-line" />
          <motion.span style={{ scaleY: fill }} className="absolute bottom-0 left-[11px] top-0 w-px origin-top bg-gradient-to-b from-iris to-azure" />
          {steps.map((st, i) => (
            <Step key={st.key} s={st} i={i} onActive={setActive} />
          ))}
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-28">
            <div className="overflow-hidden rounded-2xl border border-line-2 bg-surface shadow-[0_40px_80px_-40px_var(--shadow)]">
              <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
                <span className="flex gap-1.5">
                  {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                    <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                  ))}
                </span>
                <span className="flex-1 truncate rounded-md bg-bg px-3 py-1 text-center font-mono text-[0.6rem] text-muted">
                  gtos / <span style={{ color: s.color }}>{s.key}</span>
                </span>
                <span className="font-mono text-[0.55rem] text-muted">● illustration</span>
              </div>
              <div className="relative aspect-[5/3] bg-bg">
                <AnimatePresence mode="wait">
                  <motion.div key={s.key} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                    <Screen k={s.key} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-line p-3">
              <div className="flex justify-between font-mono text-[0.5rem] uppercase tracking-widest text-muted">
                <span>Timeline</span>
                <span>
                  {String(active + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")} · {s.title}
                </span>
              </div>
              <div className="relative mt-2 flex gap-1">
                {steps.map((st, i) => (
                  <span
                    key={st.key}
                    className="h-6 flex-1 truncate rounded px-1.5 font-mono text-[0.5rem] leading-6 transition"
                    style={{ background: i <= active ? `${st.color}33` : "var(--ghost)", color: i <= active ? st.color : "var(--muted)" }}
                  >
                    {st.title}
                  </span>
                ))}
                <motion.span
                  className="absolute -top-1 bottom-[-4px] w-0.5 rounded bg-ink"
                  animate={{ left: `${((active + 0.5) / steps.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 26 }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {experience.slice(1).map((e) => (
        <div key={e.company} className="card mt-16 grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow !text-[0.58rem]">{e.period} · {e.type}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold">{e.role}</h3>
            <p className="mt-2 text-muted">{e.summary}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {e.stack.map((x) => (
                <span key={x} className="chip">{x}</span>
              ))}
            </div>
          </div>
          <ol className="space-y-4">
            {e.points.map((p, i) => (
              <li key={p} className="flex gap-4 border-b border-line pb-4">
                <span className="font-mono text-xs text-iris">{String(i + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
