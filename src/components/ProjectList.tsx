"use client";

import { ArrowUpRight } from "lucide-react";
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
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#2b3540] to-[#3f6c8b] p-5 text-white">
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/60">{p.kind}</span>
      <div>
        <p className="font-display text-2xl font-bold leading-tight">{p.name}</p>
        <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-wider text-white/60">{p.stack.slice(0, 4).join(" · ")}</p>
      </div>
    </div>
  );
}

/** Project cards: screenshot on top, then kind, name, one line and the main tools. */
export default function ProjectList({ list }: { list: Project[] }) {
  return (
    <ol className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/projects/${p.slug}`}
            onPointerEnter={() => sfx("tick")}
            data-cursor-label="View"
            className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface/60 shadow-[0_18px_40px_-30px_var(--shadow)] transition duration-300 hover:-translate-y-1.5 hover:border-iris/50 hover:shadow-[0_30px_50px_-28px_var(--shadow)]"
          >
            <span className="relative m-2 block aspect-[16/10] overflow-hidden rounded-2xl bg-raise">
              {p.image ? (
                <>
                  {/* soft copy fills the frame; the real screenshot sits on top, whole and uncropped */}
                  <Image src={p.image} alt="" aria-hidden fill sizes="10rem" className="scale-110 object-cover opacity-60 blur-xl" />
                  <Image src={p.image} alt={`${p.name} screenshot`} fill sizes="(min-width: 1280px) 28rem, (min-width: 640px) 50vw, 100vw" className="object-contain" />
                </>
              ) : (
                <Placeholder p={p} />
              )}
              {p.live && (
                <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[#2b3540]/90 px-2.5 py-1 font-mono text-[0.6rem] font-semibold uppercase tracking-widest text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7ee0a8]" /> Live
                </span>
              )}
            </span>
            <span className="flex flex-1 flex-col px-5 pb-5 pt-3">
              <span className={`font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] ${categoryTone[p.category].text}`}>
                {p.kind.split(" · ")[0]} · {p.year}
              </span>
              <span className="mt-2 flex items-start justify-between gap-3">
                <span className="font-display text-2xl font-bold leading-tight tracking-tight text-ink">{p.name}</span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-2 transition duration-300 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-cta group-hover:text-cta-ink">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </span>
              <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{p.blurb}</span>
              <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {p.stack.slice(0, 3).map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
