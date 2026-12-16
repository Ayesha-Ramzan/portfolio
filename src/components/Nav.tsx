"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { live, profileGroups } from "@/data/links";
import { assistant, certificates, profile, projects } from "@/data/profile";

import { setSound, setTheme, sfx, useSound, useTheme } from "@/lib/prefs";
import { sections } from "@/lib/sections";
import BrandMark from "./BrandMark";

// set by the Home button and the logo: the home page should then open on its first screen
let openAtTop = false;
const goHome = () => {
  openAtTop = true;
};

export function Logo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--iris)" />
          <stop offset="1" stopColor="var(--azure)" />
        </linearGradient>
      </defs>
      <path d="M4 27 15 5h3l-8 17h9l-2.5 5z" fill="url(#logo-g)" />
      <path d="M19 27 22 21h-3l3-6 6 12z" fill="var(--azure)" />
    </svg>
  );
}

/** Text that rolls up to a copy of itself on hover. */
export function Roll({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <span className="block transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">{children}</span>
      <span aria-hidden="true" className="absolute left-0 top-full block text-iris transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">
        {children}
      </span>
    </span>
  );
}

function SoundButton() {
  const on = useSound();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Sound"
      data-cursor-label={on ? "Mute" : "Sound"}
      onClick={() => {
        setSound(!on);
        sfx("toggle", true);
      }}
      className={`hidden h-11 w-11 place-items-center rounded-full border bg-surface/80 transition sm:grid ${on ? "border-iris/60 text-iris" : "border-line-2 text-ink hover:border-iris/60"}`}
    >
      <span className="snd-bars flex h-4 items-center gap-[3px]" data-on={on} aria-hidden>
        {[0.55, 1, 0.7, 0.4].map((h, i) => (
          <i key={i} style={{ "--h": on ? h : 0.25, animationDelay: `${i * 0.15}s` } as React.CSSProperties} />
        ))}
      </span>
    </button>
  );
}

function ThemeSwitch() {
  const theme = useTheme();
  const light = theme === "light";
  return (
    <button
      type="button"
      aria-label={light ? "Dark theme" : "Light theme"}
      data-cursor-label={light ? "Night" : "Day"}
      onClick={() => {
        setTheme(light ? "dark" : "light");
        sfx("toggle");
      }}
      className={`relative h-8 w-[3.6rem] overflow-hidden rounded-full border border-line-2 transition-colors duration-500 ${
        light ? "bg-gradient-to-r from-[#8fd0ff] to-[#cfe9ff]" : "bg-gradient-to-r from-[#0d1a3d] to-[#1b2d6b]"
      }`}
    >
      {/* stars / clouds */}
      <span className={`absolute inset-0 transition-opacity duration-500 ${light ? "opacity-0" : "opacity-100"}`}>
        {[
          [62, 30, 2],
          [78, 60, 1.5],
          [70, 75, 1],
          [86, 35, 1],
        ].map(([l, t, s], i) => (
          <span key={i} className="absolute rounded-full bg-white" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s }} />
        ))}
      </span>
      <span className={`absolute left-6 top-4 h-2 w-5 rounded-full bg-white/90 transition-all duration-500 ${light ? "opacity-100" : "translate-y-3 opacity-0"}`} />
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className={`absolute top-1 h-6 w-6 rounded-full shadow-md ${light ? "right-1 bg-[#ffd34d]" : "left-1 bg-[#e8ecf5]"}`}
      >
        {!light && (
          <>
            <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#c4cbd8]" />
            <span className="absolute bottom-1.5 right-1.5 h-1 w-1 rounded-full bg-[#c4cbd8]" />
          </>
        )}
      </motion.span>
    </button>
  );
}

function Menu({ onClose }: { onClose: () => void }) {
  const [first] = profile.name.split(" ");
  const path = usePathname();
  const socials = live([...profileGroups[0].links, ...profileGroups[3].links]);
  const item = "group flex items-center gap-3 border-b border-line py-2.5";
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[69] bg-bg/40 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="panel fixed right-3 top-20 z-[71] max-h-[calc(100svh-6rem)] w-[min(40rem,calc(100vw-1.5rem))] origin-top-right overflow-y-auto rounded-3xl p-5 sm:right-6 sm:p-6"
        role="dialog"
        aria-label="Menu"
      >
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-iris/15 blur-3xl" />
        <div className="relative flex items-start justify-between">
          <span className="eyebrow-head flex items-center gap-2 !text-[0.62rem]">
            <span className="h-1.5 w-1.5 rounded-full bg-iris" /> Menu
          </span>
          <span className="outline-text font-display text-4xl font-bold uppercase leading-none tracking-tight">{first}</span>
        </div>
        <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
          <Link href="/projects" onClick={onClose} className="flex items-baseline gap-1.5 rounded-full border border-iris/40 bg-iris/10 px-3 py-1 transition hover:bg-iris/20">
            <b className="font-display text-lg text-ink">{projects.length}+</b>
            <span className="font-mono text-[0.55rem] font-semibold uppercase tracking-widest text-iris">projects</span>
          </Link>
          <Link href="/certificates" onClick={onClose} className="flex items-baseline gap-1.5 rounded-full border border-azure/40 bg-azure/10 px-3 py-1 transition hover:bg-azure/20">
            <b className="font-display text-lg text-ink">{certificates.length}</b>
            <span className="font-mono text-[0.55rem] font-semibold uppercase tracking-widest text-azure">certificates</span>
          </Link>
          {["AI", "Python", "Next.js", "WhatsApp"].map((t) => (
            <span key={t} className="chip !text-[0.55rem]">{t}</span>
          ))}
        </div>

        <div className="relative mt-6">
          <p className="eyebrow-head !text-[0.6rem] !text-muted">Explore</p>
          <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
            {sections.map((s, i) => (
              <motion.li key={s.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.03 }}>
                <Link href={s.href} onClick={onClose} className={`${item} ${path === s.href ? "text-iris" : ""}`}>
                  <span className="w-5 font-mono text-[0.6rem] text-iris">{s.index}</span>
                  <span className="flex-1 text-[0.95rem] font-medium">
                    <Roll>{s.label}</Roll>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-1 group-hover:text-iris" />
                </Link>
              </motion.li>
            ))}
            <li>
              <button
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new Event("open-aira"));
                }}
                className={`${item} w-full text-left`}
              >
                <span className="w-5 font-mono text-[0.6rem] text-azure">AI</span>
                <span className="flex-1 text-[0.95rem] font-medium">Ask {assistant.name}</span>
                <span className="kbd">/</span>
              </button>
            </li>
          </ul>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <div className="flex flex-wrap gap-2">
            {socials.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer" aria-label={l.label} className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-bg/60 transition hover:-translate-y-0.5 hover:border-iris">
                <BrandMark brand={l.brand} className="h-4 w-4" mono />
              </a>
            ))}
          </div>
          <Link href="/contact" onClick={onClose} className="rounded-xl bg-solid px-5 py-2.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-solid-ink transition hover:bg-solid/90">
            Hire me →
          </Link>
        </div>
      </motion.div>
    </>
  );
}

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  // Next can leave the home page scrolled to its end after coming from another page, so reset it here
  useEffect(() => {
    if (path !== "/" || !openAtTop) return;
    openAtTop = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Primary"
        className={`relative flex h-16 items-center justify-between px-4 transition-all duration-500 sm:h-[4.5rem] sm:px-6 ${
          scrolled ? "border-b border-line bg-bg/75 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        {/* back to the home page from any inner page */}
        <div className="w-40 max-sm:w-auto">
          {path !== "/" && (
            <Link
              href="/"
              onClick={goHome}
              aria-label="Back to the home page"
              data-cursor-label="Home"
              className="group flex w-fit items-center gap-2.5 rounded-full border border-line-2 bg-surface/80 p-1 transition hover:border-iris/60 sm:pr-4"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-bg transition group-hover:-translate-x-0.5">
                <ArrowLeft className="h-4 w-4" />
              </span>
              <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.2em] max-sm:hidden">Home</span>
            </Link>
          )}
        </div>
        <Link href="/" onClick={goHome} className="group flex items-center gap-2.5 sm:absolute sm:left-1/2 sm:-translate-x-1/2" data-cursor-label="Home">
          <Logo />
          <span className="font-mono text-[0.7rem] font-semibold uppercase tracking-[0.3em]">
            <Roll>{profile.name}</Roll>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <SoundButton />
          <ThemeSwitch />
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            data-cursor-label="Menu"
            onClick={() => {
              setOpen((o) => !o);
              sfx("click");
            }}
            className={`grid h-11 w-11 place-items-center rounded-full border bg-surface/80 transition ${open ? "border-iris text-iris" : "border-line-2 hover:border-iris/60"}`}
          >
            {open ? (
              <X className="h-4 w-4" />
            ) : (
              <span className="grid grid-cols-2 gap-[4px]">
                {Array.from({ length: 6 }).map((_, k) => (
                  <span key={k} className="h-[3px] w-[3px] rounded-full bg-current" />
                ))}
              </span>
            )}
          </button>
        </div>
        <motion.span style={{ scaleX: progress }} className="absolute bottom-0 left-0 right-0 h-px origin-left bg-gradient-to-r from-iris to-azure" />
      </nav>
      <AnimatePresence>{open && <Menu onClose={() => setOpen(false)} />}</AnimatePresence>
    </header>
  );
}
