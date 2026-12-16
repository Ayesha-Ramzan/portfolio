"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Workflow } from "lucide-react";
import Link from "next/link";
import { profile } from "@/data/profile";
import Floaters from "./Floaters";
import Robot from "./Robot";
import SkillIcon from "./SkillIcon";
import Smoke from "./Smoke";

const ease = [0.22, 1, 0.36, 1] as const;

function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="absolute -left-40 top-0 h-[34rem] w-[34rem] rounded-full bg-iris/[0.08] blur-3xl" />
      <div className="absolute -right-40 bottom-0 h-[34rem] w-[34rem] rounded-full bg-sand/[0.14] blur-3xl" />
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
        <line x1="8" y1="100" x2="40" y2="0" stroke="var(--iris)" strokeOpacity="0.35" strokeWidth="0.08" />
        <line x1="64" y1="100" x2="97" y2="0" stroke="var(--azure)" strokeOpacity="0.35" strokeWidth="0.08" />
        <line x1="0" y1="76" x2="24" y2="100" stroke="var(--azure)" strokeOpacity="0.25" strokeWidth="0.08" />
      </svg>
    </div>
  );
}

/** The stack row under the name: four tools that carry most of the work. */
const stack: { name: string; role: string; icon?: "ai" }[] = [
  { name: "Python", role: "Backend" },
  { name: "Next.js", role: "Frontend" },
  { name: "PostgreSQL", role: "Database" },
  { name: "Agents & AI", role: "Automation", icon: "ai" },
];

/** Right-hand pitch: what she builds, with the two main actions. */
function Pitch() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 1, delay: 0.6, ease }}
      className="w-full max-w-[24rem]"
    >
      <h2 className="font-display text-[clamp(2rem,3.2vw,2.75rem)] font-bold leading-[1.06] tracking-tight">
        Useful AI should feel <span className="text-iris">effortless.</span>
      </h2>
      <p className="mt-5 text-lg leading-relaxed text-muted">{profile.intro}</p>
      <div className="mt-8 flex flex-col items-start gap-3">
        <Link
          href="/contact"
          data-cursor-label="Let's talk"
          className="group inline-flex items-center gap-4 rounded-full bg-cta py-2 pl-6 pr-2 font-semibold text-cta-ink shadow-[0_12px_30px_-14px_rgb(43_53_64/0.45)] transition hover:-translate-y-0.5"
        >
          Start a project
          <span className="grid h-10 w-10 place-items-center rounded-full bg-cta-ink text-cta transition group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>
        <Link
          href="/projects"
          className="group inline-flex items-center gap-4 rounded-full border border-line-2 bg-surface/60 py-2 pl-6 pr-2 font-semibold backdrop-blur transition hover:-translate-y-0.5 hover:border-iris"
        >
          View work
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cta text-cta-ink transition group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const [first, ...rest] = profile.name.split(" ");
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 20 });
  const py = useSpring(my, { stiffness: 60, damping: 20 });
  const glowX = useTransform(px, (v) => v * 40);

  return (
    <section
      id="top"
      onPointerMove={(e) => {
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-20"
    >
      <Backdrop />
      <Smoke />
      <Floaters x={px} y={py} />

      <div className="relative z-10 mx-auto grid w-full max-w-[104rem] flex-1 items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_1.25fr_1fr] lg:px-12">
        <div className="order-2 lg:order-1">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="mb-3 font-display text-[clamp(1.5rem,2.4vw,2.2rem)] font-semibold tracking-tight text-ink/75"
          >
            Hey, I&apos;m
          </motion.p>
          <h1 className="font-display text-[clamp(3.6rem,8.4vw,7.4rem)] font-bold leading-[0.92] tracking-tight">
            {[first, ...rest].map((w, i, all) => (
              <span key={w} className="block overflow-hidden pb-[0.14em]">
                <motion.span
                  initial={{ y: "115%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.25 + i * 0.12, ease }}
                  className={`block ${i === 0 ? "name-green" : i === all.length - 1 ? "name-blue" : "name-ink"}`}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-5 font-mono text-[0.78rem] uppercase leading-loose tracking-[0.3em] text-ink/85">
            an AI Engineer &amp;
            <br />
            Full-stack developer
          </motion.p>
          <motion.ul
            initial="hide"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.9 } } }}
            className="mt-8 grid max-w-md grid-cols-4"
            aria-label="Main stack"
          >
            {stack.map((t, i) => (
              <motion.li
                key={t.name}
                variants={{ hide: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                className={`flex flex-col items-center gap-1.5 px-2 text-center ${i ? "border-l border-line-2" : ""}`}
              >
                {t.icon === "ai" ? <Workflow className="h-7 w-7" strokeWidth={1.6} /> : <SkillIcon name={t.name} className="h-7 w-7" />}
                <span className="mt-1 text-sm font-bold leading-tight">{t.name}</span>
                <span className="text-xs text-muted">{t.role}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        {/* the android, with her face behind the helmet */}
        <div className="relative order-1 mx-auto w-full max-w-[24rem] lg:order-2 lg:max-w-[33rem]">
          <motion.div style={{ x: glowX }} className="absolute inset-x-[-12%] bottom-[8%] top-[4%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.95),rgb(216_195_165/0.28)_55%,transparent)] blur-2xl" />
          <motion.div
            id="robot-home"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease }}
            className="relative aspect-[4/5] w-full"
          >
            <Robot />
          </motion.div>
        </div>

        <div className="order-3 flex justify-center lg:justify-end">
          <Pitch />
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-[104rem] items-end justify-between px-5 pb-6 sm:px-8 lg:px-12">
        <a href="#about" className="eyebrow flex items-center gap-2 transition hover:text-iris" data-cursor-label="Scroll">
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" /> Scroll to explore
        </a>
        <span className="eyebrow hidden sm:block">{profile.location} · Remote</span>
      </div>
    </section>
  );
}
