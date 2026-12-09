"use client";

import { ArrowUpRight } from "lucide-react";
import { marketplaces, profileGroups, type ProfileLink } from "@/data/links";
import { profile } from "@/data/profile";
import BrandMark from "./BrandMark";
import { Reveal } from "./ui";

function Card({ l, n }: { l: ProfileLink; n: number }) {
  const inner = (
    <>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-bg">
        <BrandMark brand={l.brand} className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{l.label}</span>
        <span className="block truncate font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">{l.note ?? "Profile"}</span>
      </span>
      <span className="font-mono text-[0.6rem] text-muted">{String(n).padStart(2, "0")}</span>
      {l.url ? (
        <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:rotate-45 group-hover:text-iris" />
      ) : (
        <span className="rounded-full border border-dashed border-line-2 px-2 py-0.5 font-mono text-[0.5rem] uppercase tracking-widest text-muted">Soon</span>
      )}
    </>
  );
  const cls = "group flex items-center gap-4 rounded-2xl border border-line bg-surface/70 p-3.5 transition";
  return l.url ? (
    <a href={l.url} target="_blank" rel="noreferrer" className={`${cls} hover:-translate-y-0.5 hover:border-iris/50`}>
      {inner}
    </a>
  ) : (
    <div className={`${cls} opacity-70`} aria-label={`${l.label}: profile coming soon`}>
      {inner}
    </div>
  );
}

/** "Prefer a marketplace?": where else to hire her or check her work. */
export default function Marketplaces() {
  const elsewhere = profileGroups[0].links;
  return (
    <section aria-labelledby="mk-title" className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8">
      <Reveal>
        <h2 id="mk-title" className="max-w-3xl font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.05] tracking-tight">
          Prefer a marketplace? Order there — same person, same standard.
        </h2>
        <p className="mt-4 max-w-2xl text-muted">
          Or skip the platforms:{" "}
          {profile.bookingUrl ? (
            <a href={profile.bookingUrl} target="_blank" rel="noreferrer" className="text-iris underline underline-offset-4">
              book a free 20-minute call
            </a>
          ) : (
            <a href={`mailto:${profile.email}`} className="text-iris underline underline-offset-4">
              email me directly
            </a>
          )}{" "}
          and we scope it together.
        </p>
      </Reveal>
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        {[
          { title: "Hire me directly", note: "Freelance marketplaces — gigs, hourly or fixed-price.", list: marketplaces },
          { title: "Check my work", note: "Code, models and credentials, in public.", list: elsewhere },
        ].map((col) => (
          <Reveal key={col.title}>
            <div className="flex items-end justify-between border-b border-line pb-4">
              <div>
                <p className="font-display text-lg font-bold">{col.title}</p>
                <p className="text-sm text-muted">{col.note}</p>
              </div>
              <span className="font-mono text-[0.62rem] text-muted">{String(col.list.length).padStart(2, "0")}</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {col.list.map((l, i) => (
                <Card key={l.label} l={l} n={i + 1} />
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
