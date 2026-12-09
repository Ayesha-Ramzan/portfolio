"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Project, ProjectCategory } from "@/data/profile";
import { sfx } from "@/lib/prefs";

/** One colour per kind of work: used for the small label and the preview frame. */
export const categoryTone: Record<ProjectCategory, { text: string; frame: string }> = {
  "AI & Agents": { text: "text-iris", frame: "#557a93" },
  "Web Apps": { text: "text-azure", frame: "#d8c3a5" },
  "Developer Tools": { text: "text-ink/75", frame: "#2b3540" },
  "Client Work": { text: "text-muted", frame: "#a9bccb" },
};

/** Preview used when a project has no screenshot: its name and stack on a tinted card. */
function Placeholder({ p }: { p: Project }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#121722] to-[#1d2640] p-5 text-white">
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/60">{p.kind}</span>
      <div>
        <p className="font-display text-2xl font-bold leading-tight">{p.name}</p>
        <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-wider text-white/60">{p.stack.slice(0, 4).join(" · ")}</p>
      </div>
    </div>
  );
}

/**
 * Big editorial list of projects: label (kind · year), large name, one line, round arrow.
 * Hovering a row shows a still preview of the project inside the row, just left of the arrow.
 */
export default function ProjectList({ list }: { list: Project[] }) {
  return (
    <ol className="border-t border-line">
      {list.map((p) => (
        <li key={p.slug} className="relative border-b border-line">
          <Link
            href={`/projects/${p.slug}`}
            onPointerEnter={() => sfx("tick")}
            data-cursor-label="View"
            className="group flex items-center gap-6 py-7 md:py-9"
          >
            <span className="min-w-0 flex-1 lg:pr-[19rem]">
              <span className={`block font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] ${categoryTone[p.category].text}`}>
                {p.kind.split(" · ")[0]} · {p.year}
              </span>
              <span className="mt-2 block font-display text-[clamp(2.2rem,5.4vw,4.4rem)] font-bold leading-[1] tracking-tight text-ink/55 transition duration-500 group-hover:translate-x-3 group-hover:text-ink">
                {p.name}
              </span>
              <span className="mt-3 block max-w-2xl text-[0.95rem] text-muted">{p.blurb}</span>
            </span>

            {/* preview: sits still in the row, next to the arrow */}
            <span
              aria-hidden
              className="pointer-events-none absolute right-20 top-1/2 z-10 hidden w-64 -translate-y-1/2 translate-x-4 rounded-2xl p-2 opacity-0 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.45)] transition duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 lg:block"
              style={{ background: categoryTone[p.category].frame }}
            >
              <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-white">
                {p.image ? <Image src={p.image} alt="" fill sizes="16rem" className="object-cover object-top" /> : <Placeholder p={p} />}
              </span>
            </span>

            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line-2 transition duration-300 group-hover:border-transparent group-hover:bg-cta group-hover:text-cta-ink">
              <ArrowUpRight className="h-4 w-4 transition duration-300 group-hover:hidden" />
              <ArrowRight className="hidden h-4 w-4 group-hover:block" />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
