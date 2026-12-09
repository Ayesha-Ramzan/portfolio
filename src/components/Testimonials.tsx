"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { testimonials } from "@/data/profile";
import { SectionHead } from "./ui";

/** Client quotes, word for word. Hidden until there is at least one. */
export default function Testimonials() {
  const [i, setI] = useState(0);
  if (!testimonials.length) return null;
  const t = testimonials[i];
  const go = (d: number) => setI((n) => (n + d + testimonials.length) % testimonials.length);
  const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <section id="testimonials" className="relative mx-auto max-w-[90rem] px-5 py-24 sm:px-8 md:py-32">
      <SectionHead sid="testimonials" title="In their" accent="words." deck="What clients said, quoted word for word." />
      <div className="relative overflow-hidden rounded-3xl border border-line-2 bg-gradient-to-br from-raise to-surface p-7 sm:p-10">
        <span aria-hidden className="pointer-events-none absolute -top-4 right-6 font-display text-[10rem] font-bold leading-none text-ghost">{String(i + 1).padStart(2, "0")}</span>
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }} className="relative">
            <blockquote className="max-w-4xl font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-snug">“{t.quote}”</blockquote>
            <figcaption className="mt-8 flex flex-wrap items-center gap-4">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-iris font-mono text-xs text-iris">{initials(t.name)}</span>
              <span>
                <span className="block font-semibold">{t.name}</span>
                <span className="eyebrow !text-[0.55rem]">{t.role}{t.date ? ` · ${t.date}` : ""}</span>
              </span>
              {t.url && (
                <a href={t.url} target="_blank" rel="noreferrer" className="chip hover:!text-iris">
                  Read the original <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {testimonials.length > 1 && (
          <div className="mt-10 flex items-center gap-4 border-t border-line pt-5">
            <div className="flex flex-1 gap-1">
              {testimonials.map((x, k) => (
                <button key={k} onClick={() => setI(k)} className={`flex-1 border-t-2 pt-2 text-left font-mono text-[0.55rem] uppercase tracking-widest ${k === i ? "border-iris text-iris" : "border-line text-muted"}`}>
                  {String(k + 1).padStart(2, "0")} {x.name.split(" ")[0]}
                </button>
              ))}
            </div>
            <button onClick={() => go(-1)} aria-label="Previous" className="grid h-10 w-10 place-items-center rounded-full border border-line-2"><ArrowLeft className="h-4 w-4" /></button>
            <button onClick={() => go(1)} aria-label="Next" className="grid h-10 w-10 place-items-center rounded-full border border-line-2"><ArrowRight className="h-4 w-4" /></button>
          </div>
        )}
      </div>
    </section>
  );
}
