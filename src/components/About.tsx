"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { profile, projects } from "@/data/profile";
import { sec } from "@/lib/sections";
import Robot from "./Robot";
import { Accent, PageLink, Reveal } from "./ui";

const keywords: Record<string, string> = {
  agentic: "text-iris",
  ai: "text-iris",
  "next.js": "text-azure",
  react: "text-azure",
  fastapi: "text-iris",
  python: "text-iris",
  whatsapp: "text-iris",
  gtos: "text-azure",
  products: "text-azure",
};

function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.45, 1]);
  const key = w.toLowerCase().replace(/[^a-z.]/g, "").replace(/\.$/, "");
  return (
    <motion.span style={{ opacity }} className={keywords[key] ?? ""}>
      {w}{" "}
    </motion.span>
  );
}

/** A paragraph whose words light up one by one as it scrolls through the viewport. */
function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} w={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

const principles = [
  { t: "Problem first", d: "Every project starts with a real problem, not a tech stack." },
  { t: "Tested, then shipped", d: "pytest and Playwright before anything reaches real users." },
  { t: "Yours to keep", d: "Readable code, a handover guide, and accounts in your name." },
];

export default function About() {
  const meta = sec("about");
  const dock = useRef<HTMLDivElement>(null);
  const { scrollYProgress: dockP } = useScroll({ target: dock, offset: ["start end", "center center"] });
  const dockY = useTransform(dockP, [0, 1], [120, 0]);
  const dockO = useTransform(dockP, [0, 0.5], [0, 1]);
  const dockS = useTransform(dockP, [0, 1], [0.92, 1]);
  const aiCount = projects.filter((p) => p.category === "AI & Agents").length;

  return (
    <section id="about" className="relative mx-auto max-w-[90rem] overflow-x-clip px-5 py-24 sm:px-8 md:py-36">
      <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-8 rounded-[2rem] bg-gradient-to-b from-iris/20 via-transparent to-sand/30 blur-3xl" />
          {/* the android rises into place with the page as you scroll in */}
          <motion.div ref={dock} style={{ y: dockY, opacity: dockO, scale: dockS }} className="relative aspect-[4/5]">
            <Robot />
          </motion.div>
          <div className="mt-4 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">{profile.firstName} · hover the face</span>
            <span className="chip !text-iris">● {profile.available ? "Available" : "Busy"}</span>
          </div>
        </div>

        <div>
          <Reveal>
            <p className="eyebrow-head section-tag mb-5">
              <span className="text-iris">{meta.index}</span> — {meta.label}
            </p>
            <h2 className="font-display text-[clamp(2.6rem,6.5vw,5.2rem)] font-bold leading-[1.02] tracking-tight">
              Curious builder,
              <br />
              <Accent>careful shipper.</Accent>
            </h2>
            <PageLink sid="about" className="mt-7" />
          </Reveal>
          <div className="mt-12 space-y-7">
            <ScrollText text={profile.story[0]} className="text-[clamp(1.4rem,2.4vw,2rem)] leading-snug" />
            {profile.story.slice(1).map((p, i) => (
              <ScrollText key={i} text={p} className="text-lg leading-relaxed sm:text-xl" />
            ))}
            <ScrollText
              text={`I'm a ${profile.education}, and right now I'm going deeper into ${profile.learning.join(", ").replace(/, ([^,]*)$/, " and $1")}.`}
              className="text-lg leading-relaxed sm:text-xl"
            />
          </div>

          <Reveal delay={0.1} className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              [`${projects.length}`, "Projects"],
              [`${aiCount}`, "AI builds"],
              ["EN+PA", "GTOS languages"],
              ["<24h", "Reply time"],
            ].map(([n, l]) => (
              <div key={l} className="bg-bg p-5">
                <p className="font-display text-3xl font-semibold">{n}</p>
                <p className="eyebrow mt-1 !text-[0.6rem]">{l}</p>
              </div>
            ))}
          </Reveal>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {principles.map((p, i) => (
              <Reveal key={p.t} delay={0.15 + i * 0.05} className="card p-5">
                <span className="font-mono text-xs text-iris">0{i + 1}</span>
                <p className="mt-3 font-semibold">{p.t}</p>
                <p className="mt-1 text-sm text-muted">{p.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
