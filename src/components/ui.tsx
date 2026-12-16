"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { sec } from "@/lib/sections";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Headline accent: green→blue gradient words, closed by a blue full stop. */
export function Accent({ children }: { children: string }) {
  const text = children.replace(/\.$/, "");
  return (
    <>
      <span className="grad">{text}</span>
      <span className="text-azure">.</span>
    </>
  );
}

/** "Open the full … page" pill shown under a home-page section; hidden on that page itself. */
export function PageLink({ sid, className = "" }: { sid: string; className?: string }) {
  const meta = sec(sid);
  const path = usePathname();
  if (path === meta.href) return null;
  return (
    <Link href={meta.href} className={`group inline-flex items-center gap-3 rounded-full border border-line-2 py-1.5 pl-5 pr-1.5 text-sm font-semibold transition hover:border-iris ${className}`}>
      Open the full {meta.label.toLowerCase()} page
      <span className="grid h-8 w-8 place-items-center rounded-full bg-cta text-cta-ink transition group-hover:translate-x-0.5">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

export function SectionHead({
  sid,
  index: indexProp,
  label: labelProp,
  title,
  accent,
  deck,
  aside,
}: {
  sid?: string;
  index?: string;
  label?: string;
  title: string;
  accent?: string;
  deck?: string;
  aside?: ReactNode;
}) {
  const meta = sid ? sec(sid) : null;
  const path = usePathname();
  const Heading = meta?.href === path ? "h1" : "h2";
  const index = indexProp ?? meta?.index ?? "";
  const label = labelProp ?? meta?.label ?? "";
  return (
    <Reveal className="mb-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="eyebrow-head section-tag mb-5">
          <span className="text-iris">{index}</span> — {label}
        </p>
        <Heading className="font-display text-[clamp(2.6rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-tight">
          {title} {accent && <Accent>{accent}</Accent>}
        </Heading>
        {deck && <p className="mt-6 max-w-xl text-muted">{deck}</p>}
        {sid && <PageLink sid={sid} className="mt-7" />}
      </div>
      {aside}
    </Reveal>
  );
}

export function Section({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32 ${className}`}>
      {children}
    </section>
  );
}
