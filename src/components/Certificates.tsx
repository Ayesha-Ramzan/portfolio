"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { certificates, profile, projects, type Certificate } from "@/data/profile";
import { sfx } from "@/lib/prefs";
import { SectionHead } from "./ui";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function usedIn(c: Certificate) {
  const keys = (c.skills ?? []).map(norm);
  return projects.filter((p) => p.stack.some((s) => keys.some((k) => k.length > 2 && (norm(s).startsWith(k) || k.startsWith(norm(s))))));
}

/** The real certificate, laid on a sheet of paper (portrait certificates sit centred on it). */
export function Sheet({ c, priority = false }: { c: Certificate; priority?: boolean }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-25px_rgb(0_0_0/0.55)] ring-1 ring-black/5">
      <Image
        src={c.image}
        alt={`${c.title} certificate, issued to ${profile.name} by ${c.issuer}`}
        fill
        priority={priority}
        draggable={false}
        sizes="(min-width: 1024px) 36rem, 92vw"
        className={c.portrait ? "object-contain p-2" : "object-cover"}
      />
    </div>
  );
}

export default function Certificates() {
  const platforms = useMemo(() => Array.from(new Set(certificates.map((c) => c.platform))), []);
  const issuers = useMemo(() => new Set(certificates.map((c) => c.issuer)).size, []);
  const [filter, setFilter] = useState("All");
  const [i, setI] = useState(0);
  const [thrown, setThrown] = useState<{ key: string; dir: number } | null>(null);
  const [copyResult, setCopyResult] = useState<{ id: string; copied: boolean } | null>(null);

  const list = certificates.filter((c) => filter === "All" || c.platform === filter);
  if (!certificates.length) return null;
  const idx = ((i % list.length) + list.length) % list.length;
  const c = list[idx];
  const used = usedIn(c);
  const copyStatus = copyResult && copyResult.id === c.credentialId ? copyResult : null;

  async function copyCredential(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopyResult({ id, copied: true });
    } catch {
      setCopyResult({ id, copied: false });
    }
  }

  const go = (d: number) => {
    sfx("whoosh");
    setThrown({ key: list[idx].title, dir: d });
    setI((n) => n + d);
    setCopyResult(null);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) go(info.offset.x < 0 ? 1 : -1);
  };

  const pile = Array.from({ length: Math.min(4, list.length) }, (_, k) => list[(idx + k) % list.length]);

  return (
    <section id="certificates" className="relative z-10 -mt-px overflow-hidden rounded-t-[2.5rem] border-t border-line bg-surface">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-sand/[0.08] blur-3xl" />
      <div className="relative mx-auto max-w-[90rem] px-5 py-24 sm:px-8 md:py-32">
        <SectionHead
          sid="certificates"
          title="Proof,"
          accent="verified."
          deck="The real paper trail, on the desk. Throw a certificate off the pile to see the next one."
          aside={
            <div className="flex gap-8">
              {[
                [certificates.length, "Credentials"],
                [issuers, "Issuers"],
                [platforms.length, "Platforms"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-4xl font-semibold tabular-nums">{String(n).padStart(2, "0")}</p>
                  <p className="eyebrow mt-1 !text-[0.55rem]">{l}</p>
                </div>
              ))}
            </div>
          }
        />

        <div className="mb-12 flex flex-wrap gap-2 border-t border-line pt-8" role="tablist" aria-label="Filter by platform">
          {["All", ...platforms].map((p) => (
            <button
              key={p}
              role="tab"
              aria-selected={filter === p}
              onClick={() => {
                setFilter(p);
                setI(0);
                setCopyResult(null);
                sfx("click");
              }}
              className={`chip !px-3.5 !py-1.5 transition ${filter === p ? "pill-on" : "hover:text-ink"}`}
            >
              {p} <span className="opacity-60">{String(p === "All" ? certificates.length : certificates.filter((x) => x.platform === p).length).padStart(2, "0")}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "Enter") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
            aria-label={`Certificates, ${idx + 1} of ${list.length}. Use the left and right arrow keys, or Enter, to leaf through.`}
            className="outline-none"
          >
            <div className="relative mx-auto aspect-[1.414] w-full max-w-xl">
              {pile
                .slice()
                .reverse()
                .map((p, k, arr) => {
                  const depth = arr.length - 1 - k;
                  const top = depth === 0;
                  return (
                    <motion.div
                      key={`${p.title}-${idx}-${depth}`}
                      className={`absolute inset-0 ${top ? "cursor-grab active:cursor-grabbing" : ""}`}
                      initial={false}
                      animate={{ rotate: depth === 0 ? 0 : (depth % 2 ? -1 : 1) * (2 + depth * 1.6), y: depth * 8, x: depth * 6, scale: 1 - depth * 0.025 }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      drag={top ? "x" : false}
                      dragSnapToOrigin
                      onDragEnd={top ? onDragEnd : undefined}
                      onClick={top ? () => go(1) : undefined}
                      data-cursor-label={top ? "Throw" : undefined}
                      style={{ zIndex: 10 - depth }}
                    >
                      <Sheet c={p} priority={depth === 0} />
                    </motion.div>
                  );
                })}
              <AnimatePresence>
                {thrown && (
                  <motion.div
                    key={thrown.key + i}
                    className="pointer-events-none absolute inset-0 z-20"
                    initial={{ x: 0, rotate: 0, opacity: 1 }}
                    animate={{ x: thrown.dir * 700, y: -120, rotate: thrown.dir * 28, opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                    onAnimationComplete={() => setThrown(null)}
                  >
                    <Sheet c={certificates.find((x) => x.title === thrown.key) ?? c} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mx-auto mt-8 flex max-w-xl items-center gap-4">
              <button onClick={() => go(-1)} aria-label="Previous certificate" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-2 transition hover:border-iris hover:text-iris">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="flex h-11 flex-1 items-center gap-1">
                {list.map((x, k) => (
                  <button
                    key={x.title}
                    aria-label={`${String(k + 1).padStart(2, "0")} — ${x.title}`}
                    onClick={() => {
                      setI(k);
                      setCopyResult(null);
                    }}
                    className="group flex h-11 flex-1 items-center"
                  >
                    <span className={`h-[3px] w-full rounded-full transition ${k === idx ? "bg-iris" : "bg-line-2 group-hover:bg-muted"}`} />
                  </button>
                ))}
              </div>
              <button onClick={() => go(1)} aria-label="Next certificate" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-2 transition hover:border-iris hover:text-iris">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <p className="eyebrow mt-4 text-center !text-[0.55rem]">Drag or click to throw · ← → to leaf through</p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={c.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-azure">{c.kind}</span>
                <span className="font-mono text-xs text-muted">
                  {String(idx + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 font-display text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-tight">{c.title}</h3>
              <p className="eyebrow mt-3">
                {c.issuer} · {c.platform}
                {c.date ? ` · ${c.date}` : ""}
              </p>

              {c.credentialId && (
                <div className="mt-8">
                  <p className="eyebrow !text-[0.55rem]">Credential ID</p>
                  <div className="mt-2 flex gap-2">
                    <code className="flex-1 truncate rounded-lg border border-line bg-bg px-3 py-2.5 font-mono text-xs">{c.credentialId}</code>
                    <button
                      onClick={() => copyCredential(c.credentialId!)}
                      className="chip !rounded-lg !px-3"
                    >
                      {copyStatus?.copied ? <Check className="h-3 w-3 text-iris" /> : <Copy className="h-3 w-3" />} {copyStatus?.copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  {copyStatus && <p role="status" className="mt-2 text-xs text-muted">{copyStatus.copied ? "Credential ID copied" : "Could not copy credential ID"}</p>}
                </div>
              )}

              {c.skills && (
                <div className="mt-8">
                  <p className="eyebrow !text-[0.55rem]">Skills covered</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {c.skills.map((s) => (
                      <span key={s} className="rounded-full border border-line px-3 py-1 text-sm">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative mt-8 border-l border-line pl-6">
                <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full border-2 border-sand bg-surface" />
                <p className="eyebrow !text-[0.55rem]">Put to work in · {String(used.length).padStart(2, "0")}</p>
                {used.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {used.slice(0, 8).map((p) => (
                      <a key={p.slug} href={p.live ?? p.code ?? "#projects"} target={p.live || p.code ? "_blank" : undefined} rel="noreferrer" className="chip !normal-case !tracking-normal !text-[0.72rem] hover:!text-iris">
                        {p.name}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted">Foundations — the groundwork under the projects.</p>
                )}
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noreferrer" className="btn-go px-5 py-2.5 font-mono text-[0.65rem] uppercase tracking-wider">
                    Verify with {c.issuer.split(" ")[0]} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
                <Link href="/certificates" className="btn-ghost px-5 py-2.5 font-mono text-[0.65rem] uppercase tracking-wider">
                  All certificates <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a href={`${profile.socials.linkedin}details/certifications/`} target="_blank" rel="noreferrer" className="btn-ghost px-5 py-2.5 font-mono text-[0.65rem] uppercase tracking-wider">
                  See on LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
