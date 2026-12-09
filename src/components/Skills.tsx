"use client";

import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { certificates, profile, skillGroups } from "@/data/profile";
import { projectsForSkill } from "@/lib/match";
import { sfx } from "@/lib/prefs";
import SkillIcon from "./SkillIcon";
import { SectionHead } from "./ui";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const blurbs: Record<string, string> = {
  "AI & Agents": "Models I build and think with.",
  Backend: "Servers, APIs, the logic.",
  Frontend: "Interfaces for the web.",
  "Data & Infra": "Where data lives and ships from.",
  Quality: "How it stays working.",
};
const dots = ["bg-iris", "bg-azure", "bg-iris", "bg-azure", "bg-iris"];

type Skill = { name: string; note: string; group: string };

const shippedIn = projectsForSkill;
function verifiedBy(skill: string) {
  const k = norm(skill);
  return certificates.filter((c) => c.skills?.some((s) => norm(s).startsWith(k) || k.startsWith(norm(s))));
}

function Drum({ items, active, onPick }: { items: Skill[]; active: number; onPick: (i: number) => void }) {
  const n = items.length;
  const step = 360 / n;
  const radius = Math.max(260, (n * 150) / (2 * Math.PI));
  const rot = useMotionValue(0);
  const smooth = useSpring(rot, { stiffness: 80, damping: 20 });
  const drag = useRef<{ x: number; r: number; moved: boolean } | null>(null);
  const idle = useRef(true);

  useEffect(() => {
    rot.set(-active * step);
  }, [active, step, rot]);

  // idle spin, only while the drum is on screen (no work at all when scrolled away)
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let visible = false;
    const loop = () => {
      if (idle.current && !drag.current) rot.set(rot.get() - 0.04);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [rot]);

  return (
    <div
      ref={box}
      className="relative h-[22rem] touch-pan-y select-none [perspective:1200px]"
      onPointerEnter={() => (idle.current = false)}
      onPointerLeave={() => {
        idle.current = true;
        drag.current = null;
      }}
      onPointerDown={(e) => (drag.current = { x: e.clientX, r: rot.get(), moved: false })}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        if (Math.abs(dx) > 4) drag.current.moved = true;
        rot.set(drag.current.r + dx * 0.25);
      }}
      onPointerUp={() => {
        if (drag.current?.moved) {
          const i = ((Math.round(-rot.get() / step) % n) + n) % n;
          onPick(i);
        }
        setTimeout(() => (drag.current = null), 0);
      }}
      data-cursor-label="Spin"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg to-transparent" />
      <motion.div className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]" style={{ rotateY: smooth, z: -radius }}>
        {items.map((s, i) => {
          const on = i === active;
          return (
            <button
              key={s.name}
              onClick={() => !drag.current?.moved && onPick(i)}
              className={`absolute -left-[4.25rem] -top-[5.5rem] flex h-44 w-[8.5rem] flex-col justify-between rounded-2xl border p-3 text-left transition-[border-color,box-shadow,background-color] duration-300 [backface-visibility:hidden] ${
                on ? "border-iris bg-surface shadow-[0_0_40px_-6px_rgb(85_122_147/0.6)]" : "border-line-2 bg-surface/90"
              }`}
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
            >
              <span className="font-mono text-[0.5rem] uppercase tracking-widest text-muted">{s.group}</span>
              <span className="mx-auto">
                <SkillIcon name={s.name} className="h-12 w-12" />
              </span>
              <span>
                <span className="block truncate text-center text-sm font-medium">{s.name}</span>
                <span className="mt-1 flex items-center justify-center gap-1 font-mono text-[0.5rem] uppercase tracking-widest text-muted">
                  <span className={`h-1 w-1 rounded-full ${on ? "bg-iris" : "bg-faint"}`} /> {shippedIn(s.name).length} shipped
                </span>
              </span>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}

function Marquee({ words }: { words: string[] }) {
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 100, damping: 30 });
  const skew = useTransform(vel, [-2000, 0, 2000], [8, 0, -8]);
  const small = [...profile.learning, ...skillGroups.flatMap((g) => g.skills.map((s) => s.name))];
  return (
    <div className="relative -mx-5 mt-28 overflow-hidden border-y border-line py-8 sm:-mx-8" aria-hidden>
      <motion.div style={{ skewX: skew }}>
        <div className="marquee" style={{ "--dur": "40s" } as React.CSSProperties}>
          {[...words, ...words].map((w, k) => (
            <span key={k} className="relative mx-8 flex items-center gap-16">
              <span className="relative font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-none tracking-tight">
                <span className="absolute -top-4 left-0 font-mono text-xs font-normal text-muted">{String((k % words.length) + 1).padStart(2, "0")}</span>
                {w}
              </span>
              <span className={`text-4xl ${k % 2 ? "text-iris" : "text-azure"}`}>✦</span>
            </span>
          ))}
        </div>
      </motion.div>
      <div className="mt-6 overflow-hidden">
        <div className="marquee rev" style={{ "--dur": "60s" } as React.CSSProperties}>
          {[...small, ...small].map((w, k) => (
            <span key={k} className="mx-4 flex items-center gap-8 font-mono text-sm uppercase tracking-[0.3em] text-muted">
              {w} <span className="text-faint">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Skills() {
  const all: Skill[] = useMemo(() => skillGroups.flatMap((g) => g.skills.map((s) => ({ ...s, group: g.name }))), []);
  const [g, setG] = useState<string>("Everything");
  const items = g === "Everything" ? all : all.filter((s) => s.group === g);
  const [active, setActive] = useState(0);
  const a = items[Math.min(active, items.length - 1)];
  const shipped = shippedIn(a.name);
  const verified = verifiedBy(a.name);

  return (
    <section id="skills" className="relative mx-auto max-w-[90rem] overflow-hidden px-5 py-24 sm:px-8 md:py-32">
      <SectionHead
        sid="skills"
        title="The"
        accent="toolbox."
        deck={`${all.length} tools across ${skillGroups.length} disciplines. Spin the drum, pick a discipline, tap a tile.`}
      />

      <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
        <div>
          <div className="space-y-1">
            {["Everything", ...skillGroups.map((x) => x.name)].map((name, i) => {
              const on = g === name;
              const count = name === "Everything" ? all.length : all.filter((s) => s.group === name).length;
              return (
                <button
                  key={name}
                  onClick={() => {
                    setG(name);
                    setActive(0);
                    sfx("click");
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left transition ${on ? "bg-surface ring-1 ring-line-2" : "hover:bg-ghost"}`}
                >
                  {i > 0 && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dots[(i - 1) % dots.length]}`} />}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm ${on ? "font-semibold" : "text-ink/80"}`}>{name}</span>
                    {i > 0 && <span className="block truncate font-mono text-[0.52rem] uppercase tracking-widest text-muted">{blurbs[name] ?? ""}</span>}
                  </span>
                  <span className="font-mono text-[0.6rem] text-muted">{String(count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={a.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 overflow-hidden rounded-2xl border border-iris/30 bg-gradient-to-br from-iris/10 to-transparent p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-bg">
                  <SkillIcon name={a.name} className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-mono text-[0.52rem] uppercase tracking-widest text-muted">{a.group}</p>
                  <p className="font-display text-lg font-semibold">{a.name}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted">{a.note}</p>
              <div className="mt-5 flex gap-8 border-t border-line pt-4">
                <div>
                  <p className="font-mono text-[0.5rem] uppercase tracking-widest text-muted">Verified</p>
                  <p className="font-display text-2xl text-iris">{String(verified.length).padStart(2, "0")}</p>
                </div>
                <div>
                  <p className="font-mono text-[0.5rem] uppercase tracking-widest text-muted">Shipped in</p>
                  <p className="font-display text-2xl">{String(shipped.length).padStart(2, "0")}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="min-w-0">
          <Drum
            key={g}
            items={items}
            active={Math.min(active, items.length - 1)}
            onPick={(i) => {
              setActive(i);
              sfx("tick");
            }}
          />
          <div className="mt-2 flex justify-between">
            <span className="eyebrow !text-[0.55rem]">Drag to spin · tap a tile</span>
            <span className="eyebrow !text-[0.55rem] !text-iris">{a.name}</span>
          </div>

          <div className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-3">
            <div>
              <p className="eyebrow !text-[0.55rem]">Verified by · {String(verified.length).padStart(2, "0")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {verified.length ? (
                  verified.map((c) => (
                    <span key={c.title} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs">
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-azure text-[0.45rem] font-bold text-white">{c.issuer[0]}</span>
                      {c.title}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-muted">Proven in projects rather than a course.</p>
                )}
              </div>
            </div>
            <div>
              <p className="eyebrow !text-[0.55rem]">Shipped in · {String(shipped.length).padStart(2, "0")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {shipped.length ? (
                  shipped.slice(0, 12).map((p) => (
                    <Link key={p.slug} href={`/projects/${p.slug}`} className="flex items-center gap-1.5 rounded-full border border-line bg-surface/60 py-1 pl-1 pr-2.5 text-xs transition hover:border-iris hover:text-iris">
                      {p.image ? (
                        <span className="relative h-5 w-5 overflow-hidden rounded-full border border-line">
                          <Image src={p.image} alt="" fill sizes="20px" className="object-cover object-top" />
                        </span>
                      ) : (
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-iris/15 font-mono text-[0.5rem] font-bold text-iris">{p.name.slice(0, 1)}</span>
                      )}
                      {p.name}
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-muted">Used day to day across the work.</p>
                )}
              </div>
            </div>
            <div>
              <p className="eyebrow !text-[0.55rem]">Learning next · {String(profile.learning.length).padStart(2, "0")}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {profile.learning.map((l) => (
                  <span key={l} className="chip !border-azure/40 !text-azure">{l}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Marquee words={["Python", "Next.js", "FastAPI", "Gemini", "React", "TypeScript", "PostgreSQL", "WhatsApp"]} />
    </section>
  );
}
