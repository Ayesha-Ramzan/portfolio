"use client";

import { motion } from "framer-motion";
import { ArrowRight, Briefcase, GraduationCap, MapPin } from "lucide-react";
import Link from "next/link";
import { certificates, education, experience, profile, projects, promises, skillGroups } from "@/data/profile";
import Robot from "./Robot";
import SkillIcon from "./SkillIcon";
import { Accent, Reveal } from "./ui";

const ease = [0.22, 1, 0.36, 1] as const;

/** The full About page: story, toolkit, promises, studies and work, in her own words. */
export default function AboutFull() {
  const live = projects.filter((p) => p.live).length;
  const ai = projects.filter((p) => p.category === "AI & Agents").length;
  const job = experience.find((e) => e.current) ?? experience[0];

  return (
    <div className="mx-auto max-w-[90rem] px-5 sm:px-8">
      {/* intro */}
      <section className="grid gap-12 pb-20 pt-10 lg:grid-cols-[1.25fr_1fr] lg:items-center md:pt-14">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="eyebrow-head mb-5 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-iris" /> About
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold leading-[1] tracking-tight">
            Building with purpose, <Accent>curiosity and care.</Accent>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 max-w-xl text-lg text-muted">
            AI engineer and full-stack developer from {profile.location}, working remotely with people who want software that does real work.
          </motion.p>
          <motion.dl initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              [projects.length, "Projects"],
              [ai, "AI builds"],
              [live, "Live sites"],
              [certificates.length, "Certificates"],
            ].map(([n, l]) => (
              <div key={l} className="bg-bg p-4">
                <dt className="eyebrow !text-[0.55rem]">{l}</dt>
                <dd className="mt-1 font-display text-3xl font-bold tabular-nums">{String(n).padStart(2, "0")}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease }} className="mx-auto w-full max-w-[22rem]">
          <div className="relative aspect-[4/5]">
            <Robot />
          </div>
          <p className="mt-3 text-center font-mono text-[0.62rem] uppercase tracking-[0.25em] text-muted">Hover the helmet to meet her</p>
        </motion.div>
      </section>

      {/* story */}
      <section className="grid gap-10 border-t border-line py-20 lg:grid-cols-[0.6fr_1.4fr]">
        <Reveal>
          <p className="eyebrow-head">My story</p>
        </Reveal>
        <div className="space-y-6 text-[clamp(1.1rem,1.6vw,1.35rem)] leading-relaxed">
          {profile.story.map((p, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <p className={i === 0 ? "font-display text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-snug" : "text-ink/80"}>{p}</p>
            </Reveal>
          ))}
          <Reveal delay={0.15}>
            <p className="text-ink/80">
              I&apos;m a {profile.education}, and right now I&apos;m learning {profile.learning.join(", ").replace(/, ([^,]*)$/, " and $1")}.
            </p>
          </Reveal>
        </div>
      </section>

      {/* toolkit */}
      <section className="border-t border-line py-20">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow-head">Toolkit</p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.05] tracking-tight">The tools I reach for</h2>
            <p className="mt-3 text-muted">Chosen for the job in front of me, not for the hype.</p>
          </div>
          <Link href="/skills" className="inline-flex items-center gap-2 font-semibold text-iris hover:underline">
            Every skill in detail <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {skillGroups.map((g, i) => (
            <Reveal key={g.name} delay={i * 0.05} className="card p-5">
              <p className="font-display text-lg font-bold">{g.name}</p>
              <ul className="mt-4 space-y-2.5">
                {g.skills.map((s) => (
                  <li key={s.name} className="flex items-center gap-3 text-sm">
                    <SkillIcon name={s.name} className="h-5 w-5 shrink-0" />
                    <span className="font-medium">{s.name}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* promises */}
      <section className="border-t border-line py-20">
        <Reveal>
          <p className="eyebrow-head">Working together</p>
          <h2 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.05] tracking-tight">
            Built on trust, <Accent>shipped with care.</Accent>
          </h2>
          <p className="mt-3 text-muted">Three things I promise on every project.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {promises.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.06} className="card relative overflow-hidden p-7">
              <span className="font-mono text-xs text-iris">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-4 font-display text-2xl font-bold">{p.title}</p>
              <p className="mt-3 text-muted">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* studies + work */}
      <section className="grid gap-6 border-t border-line py-20 md:grid-cols-2">
        <Reveal className="card p-7">
          <p className="eyebrow-head flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-iris" /> Studies
          </p>
          <ul className="mt-6 space-y-5">
            {education.map((e) => (
              <li key={e.school} className="border-b border-line pb-5 last:border-0 last:pb-0">
                <p className="font-display text-xl font-bold">{e.school}</p>
                <p className="text-muted">
                  {e.program} · {e.period ?? e.year} · {e.status}
                </p>
              </li>
            ))}
          </ul>
          <Link href="/education" className="mt-6 inline-flex items-center gap-2 font-semibold text-iris hover:underline">
            Education <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
        <Reveal delay={0.08} className="card p-7">
          <p className="eyebrow-head flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-azure" /> Work
          </p>
          <p className="mt-6 font-display text-xl font-bold">
            {job.role} · {job.company}
          </p>
          <p className="text-muted">
            {job.period} · {job.type}
          </p>
          <p className="mt-4 text-ink/80">{job.summary}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <MapPin className="h-3.5 w-3.5" /> {profile.location} · works remotely worldwide
          </p>
          <Link href="/experience" className="mt-6 inline-flex items-center gap-2 font-semibold text-iris hover:underline">
            Experience <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
