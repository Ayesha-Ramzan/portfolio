"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { certificates, profile } from "@/data/profile";
import { sfx } from "@/lib/prefs";

/** Every certificate as a card; click one to see it full size (← → to leaf, Esc to close). */
export default function CertificateGallery() {
  const platforms = ["All", ...Array.from(new Set(certificates.map((c) => c.platform)))];
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = certificates.filter((c) => filter === "All" || c.platform === filter);
  const cur = open === null ? null : list[open];
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = Boolean(cur);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((n) => (n === null ? n : (n + 1) % list.length));
      if (e.key === "ArrowLeft") setOpen((n) => (n === null ? n : (n - 1 + list.length) % list.length));
      if (e.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, [isOpen, list.length]);

  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-24 sm:px-8">
      <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter by platform">
        {platforms.map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={filter === p}
            onClick={() => {
              setFilter(p);
              sfx("click");
            }}
            className={`chip !px-4 !py-2 transition ${filter === p ? "pill-on" : "hover:text-ink"}`}
          >
            {p} <span className="opacity-60">{String(p === "All" ? certificates.length : certificates.filter((c) => c.platform === p).length).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <motion.li key={c.title} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <button
              onClick={() => {
                setOpen(i);
                sfx("whoosh");
              }}
              data-cursor-label="View"
              className="group block w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition hover:-translate-y-1 hover:border-iris/50 hover:shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]"
            >
              <div className="relative aspect-[1.414] overflow-hidden bg-white">
                <Image
                  src={c.image}
                  alt={`${c.title} certificate, ${c.issuer}`}
                  fill
                  sizes="(min-width: 1024px) 28rem, (min-width: 640px) 45vw, 92vw"
                  className={`${c.portrait ? "object-contain p-2" : "object-cover"} transition duration-700 group-hover:scale-[1.03]`}
                />
              </div>
              <div className="p-5">
                <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-azure">
                  {c.kind}
                  {c.date ? ` · ${c.date}` : ""}
                </p>
                <p className="mt-2 font-display text-xl font-bold leading-tight">{c.title}</p>
                <p className="mt-1 text-sm text-muted">{c.issuer}</p>
              </div>
            </button>
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {cur && open !== null && (
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={cur.title}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="grid max-h-full w-full max-w-6xl gap-6 overflow-auto rounded-3xl bg-surface p-4 sm:p-6 lg:grid-cols-[1.6fr_1fr]"
            >
              <div className={`relative overflow-hidden rounded-2xl bg-white ${cur.portrait ? "aspect-[0.72] max-h-[78vh]" : "aspect-[1.414]"}`}>
                <Image src={cur.image} alt={`${cur.title} certificate issued to ${profile.name}`} fill sizes="(min-width: 1024px) 44rem, 92vw" className="object-contain" priority />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-azure">{cur.kind}</span>
                  <button ref={closeRef} onClick={() => setOpen(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full border border-line-2 transition hover:border-iris">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight">{cur.title}</h2>
                <dl className="mt-6 space-y-3 text-sm">
                  {[
                    ["Issued by", cur.issuer],
                    ["Date", cur.date],
                    ["Credential ID", cur.credentialId],
                    ["Skills", cur.skills?.join(", ")],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="border-b border-line pb-3">
                        <dt className="eyebrow !text-[0.55rem]">{k}</dt>
                        <dd className="mt-1 break-words font-medium">{v}</dd>
                      </div>
                    ))}
                </dl>
                <div className="mt-6 flex flex-wrap gap-2">
                  {cur.url && (
                    <a href={cur.url} target="_blank" rel="noreferrer" className="btn-go px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                      Verify <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <a href={cur.image} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                    Full size <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="mt-auto flex items-center justify-between pt-8">
                  <button onClick={() => setOpen((open - 1 + list.length) % list.length)} aria-label="Previous certificate" className="grid h-11 w-11 place-items-center rounded-full border border-line-2 transition hover:border-iris">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-xs text-muted">
                    {String(open + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
                  </span>
                  <button onClick={() => setOpen((open + 1) % list.length)} aria-label="Next certificate" className="grid h-11 w-11 place-items-center rounded-full border border-line-2 transition hover:border-iris">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
