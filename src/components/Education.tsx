"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { education } from "@/data/profile";
import { sec } from "@/lib/sections";
import { Accent, PageLink } from "./ui";

const INTRO = 42; // vw
const STEP = 52; // vw per entry
const OUTRO = 58; // vw

function Sprout({ grown, color }: { grown: boolean; color: string }) {
  return (
    <svg viewBox="0 0 40 70" className="h-20 w-12 overflow-visible" aria-hidden>
      <motion.path
        d="M20 70 C 20 52, 18 40, 21 22"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: grown ? 1 : 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      />
      {[
        ["M20 48 C 10 46, 4 38, 4 32 C 12 34, 18 40, 20 48", 0.35],
        ["M21 36 C 30 34, 36 26, 36 20 C 28 22, 22 28, 21 36", 0.5],
        ["M21 24 C 14 18, 14 10, 18 4 C 22 10, 24 18, 21 24", 0.65],
      ].map(([d, delay]) => (
        <motion.path
          key={d as string}
          d={d as string}
          fill={color}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: grown ? 1 : 0, opacity: grown ? 1 : 0 }}
          transition={{ delay: grown ? (delay as number) : 0, type: "spring", stiffness: 260, damping: 16 }}
          style={{ transformOrigin: "20px 40px" }}
        />
      ))}
    </svg>
  );
}

/** Education as a pinned horizontal timeline: a vine grows along the track as you scroll (or drag). */
export default function Education() {
  const meta = sec("education");
  const Heading = usePathname() === meta.href ? "h1" : "h2";
  const wrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const total = INTRO + education.length * STEP + OUTRO;
  const x = useTransform(p, (v) => `${-v * (total - 100)}vw`);
  const [reached, setReached] = useState(-1);
  useMotionValueEvent(p, "change", (v) => {
    const head = v * (total - 100) + 62; // vine tip sits ~62vw into the viewport
    const r = education.reduce((acc, _, i) => (head >= INTRO + i * STEP + STEP * 0.3 ? i : acc), -1);
    setReached(r);
  });
  const drag = useRef<{ x: number } | null>(null);
  const tipX = useTransform(p, (v) => Math.min(total, v * (total - 100) + 62));

  if (!education.length) return null;

  // a gentle wave across the whole track, in vw units scaled to a 0..total viewBox
  const pts: string[] = [];
  for (let i = INTRO - 4; i <= total; i += 4) pts.push(`${i},${50 + Math.sin(i / 9) * 6}`);
  const vine = `M${pts.join(" L")}`;

  return (
    <section id="education" aria-label="Education" className="relative">
      <div className="px-5 py-20 lg:hidden motion-reduce:!block">
        <p className="eyebrow-head section-tag">
          <span className="text-iris">{meta.index}</span> — {meta.label}
        </p>
        <Heading className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight">
          Where it <Accent>grows.</Accent>
        </Heading>
        <ol className="mt-8 space-y-4 border-l border-line-2 pl-4">
          {education.map((e) => (
            <li key={e.school} className="panel rounded-2xl p-5">
              <p className="font-mono text-[0.6rem] uppercase tracking-widest text-iris">
                {e.period ?? "Ongoing"} · {e.status}
              </p>
              <h3 className="mt-3 font-display text-xl font-semibold leading-tight">{e.school}</h3>
              <p className="mt-1 text-sm text-muted">{e.program}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{e.note}</p>
            </li>
          ))}
        </ol>
        <PageLink sid="education" className="mt-8" />
      </div>

      <div className="relative hidden lg:block motion-reduce:!hidden" style={{ height: `${100 + (total - 100) * 1.4}vh` }} ref={wrap}>
      <div
        className="sticky top-0 h-[100svh] select-none overflow-hidden border-y border-line"
        onPointerDown={(e) => (drag.current = { x: e.clientX })}
        onPointerMove={(e) => {
          if (!drag.current) return;
          window.scrollBy(0, (drag.current.x - e.clientX) * 1.6);
          drag.current = { x: e.clientX };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
        data-cursor-label="Drag"
      >
        <p className="eyebrow-head section-tag absolute left-5 top-24 z-10 sm:left-8">
          <span className="text-iris">{meta.index}</span> — {meta.label} — Scroll or drag →
        </p>

        <motion.div style={{ x, width: `${total}vw` }} className="relative h-full">
          {/* vine */}
          <svg className="absolute inset-x-0 top-[52%] h-[28vh] w-full -translate-y-1/2 overflow-visible" viewBox={`0 0 ${total} 100`} preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="ed-trunk" x1="0" x2="1">
                <stop offset="0" stopColor="var(--iris)" />
                <stop offset="0.6" stopColor="var(--iris)" />
                <stop offset="1" stopColor="var(--azure)" />
              </linearGradient>
              <filter id="ed-glow" x="-20%" y="-200%" width="140%" height="500%">
                <feGaussianBlur stdDeviation="1.2" />
              </filter>
              <clipPath id="ed-drawn">
                <motion.rect x={0} y={-50} height={200} width={tipX} />
              </clipPath>
            </defs>
            <path d={vine} fill="none" stroke="var(--line-2)" strokeWidth="0.25" strokeDasharray="1 1.4" vectorEffect="non-scaling-stroke" />
            <g clipPath="url(#ed-drawn)">
              <path d={vine} fill="none" stroke="url(#ed-trunk)" strokeWidth="3" vectorEffect="non-scaling-stroke" filter="url(#ed-glow)" opacity={0.5} />
              <path d={vine} fill="none" stroke="url(#ed-trunk)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>

          {/* intro */}
          <div className="absolute left-0 top-0 flex h-full flex-col justify-center pl-5 sm:pl-8" style={{ width: `${INTRO}vw` }}>
            <p className="eyebrow mb-4 !text-[0.6rem]">Roots → canopy</p>
            <Heading className="font-display text-[clamp(2.6rem,6vw,5rem)] font-bold leading-[1.02] tracking-tight">
              Where it <Accent>grows.</Accent>
            </Heading>
            <p className="mt-5 max-w-sm text-muted">
              {education.length === 1 ? "One school, one trunk." : `${education.length} programmes, one trunk — both of them running at the same time.`}
            </p>
            <PageLink sid="education" className="mt-7 self-start" />
          </div>

          {/* entries */}
          {education.map((e, i) => {
            const up = i % 2 === 0;
            const grown = reached >= i;
            const color = up ? "var(--iris)" : "var(--azure)";
            return (
              <div key={e.school} className="absolute top-0 h-full" style={{ left: `${INTRO + i * STEP}vw`, width: `${STEP}vw` }}>
                <span
                  className={`pointer-events-none absolute left-[8%] font-display text-[clamp(6rem,16vw,15rem)] font-bold leading-none tracking-tighter text-ghost ${up ? "bottom-[6%]" : "top-[10%]"}`}
                  style={{ WebkitTextStroke: "1px var(--line)" }}
                >
                  {e.year}
                </span>
                <div className={`absolute left-[18%] flex flex-col items-center ${up ? "bottom-[50%]" : "top-[52%] flex-col-reverse"}`}>
                  <motion.article
                    initial={false}
                    animate={{ opacity: grown ? 1 : 0.65, y: grown ? 0 : up ? 20 : -20 }}
                    transition={{ duration: 0.6 }}
                    className="panel w-[min(20rem,78vw)] rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[0.58rem] uppercase tracking-widest" style={{ color }}>
                        {e.period ?? "Ongoing"}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[0.55rem] uppercase tracking-widest text-muted">
                        {e.status === "In progress" && <span className="h-1.5 w-1.5 rounded-full bg-iris" />}
                        {e.status}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold leading-tight">{e.school}</h3>
                    <p className="mt-1 text-sm text-muted">{e.program}</p>
                    <span className="chip mt-3" style={{ color, borderColor: color }}>{e.short}</span>
                    <p className="mt-3 text-xs leading-relaxed text-muted">{e.note}</p>
                  </motion.article>
                  <div className={up ? "" : "rotate-180"}>
                    <Sprout grown={grown} color={color} />
                  </div>
                  <span className="relative -my-1 grid h-4 w-4 place-items-center rounded-full border-2 bg-bg" style={{ borderColor: color }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                    {grown && <span className="ping-soft absolute inset-0 rounded-full" style={{ background: color }} />}
                  </span>
                </div>
              </div>
            );
          })}

          {/* outro */}
          <div className="absolute top-0 flex h-full items-center" style={{ left: `${INTRO + education.length * STEP}vw`, width: `${OUTRO}vw` }}>
            <p className="max-w-md pl-[10vw] font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-tight text-muted">
              {education.every((e) => e.status === "In progress") ? "All of it still in progress, alongside real work." : "Roots laid, branches still forming."}{" "}
              <span className="grad">Still growing.</span>
            </p>
          </div>
        </motion.div>

        <div className="absolute inset-x-5 bottom-6 h-px bg-line sm:inset-x-8">
          <motion.span style={{ scaleX: p }} className="absolute inset-0 origin-left bg-gradient-to-r from-iris to-azure" />
        </div>
      </div>
      </div>
    </section>
  );
}
