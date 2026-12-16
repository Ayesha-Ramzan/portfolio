"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { sfx } from "@/lib/prefs";

const BASE_MS = 1500;
const COLS = 6;

function Odometer({ value }: { value: number }) {
  const digits = String(value).padStart(3, "0").split("");
  return (
    <span className="inline-flex tabular-nums" aria-label={`${value}%`}>
      {digits.map((d, i) => (
        <span key={i} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden leading-none">
          <span className="absolute left-0 top-0 flex flex-col transition-transform duration-300 ease-out" style={{ transform: `translateY(${-Number(d)}em)` }}>
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-[1em] leading-none">{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function lap(ms: number) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(Math.floor(ms % 1000)).padStart(3, "0")}`;
}

/**
 * Race-start intro: five start lights go red one by one while the counter runs,
 * then lights out — and the page is revealed by a staircase of panels.
 * Press and hold anywhere to boost.
 */
export default function Loader() {
  const [pct, setPct] = useState(0);
  const [time, setTime] = useState(0);
  const [phase, setPhase] = useState<"run" | "out" | "exit" | "done">("run");
  const boost = useRef(false);
  const lit = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the full intro plays once per visit; after that the panels just lift
    let seen = false;
    try {
      seen = sessionStorage.getItem("intro-seen") === "1";
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
    if (seen) {
      const r = requestAnimationFrame(() => setPhase("exit"));
      return () => cancelAnimationFrame(r);
    }
    document.documentElement.style.overflow = "hidden";
    const t0 = performance.now();
    let last = t0;
    let p = 0;
    let raf = 0;
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      p = Math.min(100, p + (dt / (reduce ? 300 : BASE_MS)) * 100 * (boost.current ? 3.2 : 1));
      const v = Math.floor(p);
      setPct(v);
      setTime(now - t0);
      const l = Math.min(5, Math.floor(v / 19));
      if (l > lit.current) {
        lit.current = l;
        sfx("lamp");
      }
      if (p < 100) raf = requestAnimationFrame(tick);
      else {
        setTimeout(() => {
          setPhase("out");
          sfx("go");
        }, reduce ? 0 : 180);
        setTimeout(() => setPhase("exit"), reduce ? 50 : 480);
      }
    };
    raf = requestAnimationFrame(tick);

    const down = () => {
      boost.current = true;
      sfx("rev");
    };
    const up = () => (boost.current = false);
    const kd = (e: KeyboardEvent) => e.code === "Space" && down();
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", up);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (phase !== "exit") return;
    document.documentElement.style.overflow = "";
    // never let the cover trap clicks if the panel animation doesn't report back (background tab, back/forward restore)
    const t = setTimeout(() => setPhase("done"), 1500);
    return () => clearTimeout(t);
  }, [phase]);

  // restoring the page from the back/forward cache must not leave the intro on top
  useEffect(() => {
    const show = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      document.documentElement.style.overflow = "";
      setPhase("done");
    };
    window.addEventListener("pageshow", show);
    return () => {
      window.removeEventListener("pageshow", show);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (phase === "done") return null;
  const lamps = phase === "out" || phase === "exit" ? 0 : Math.min(5, Math.floor(pct / 19));
  const [first, ...rest] = profile.name.toUpperCase().split(" ");

  return (
    <div className={`fixed inset-0 z-[100] select-none ${phase === "exit" ? "pointer-events-none" : ""}`} aria-label="Loading" role="status">
      {/* staircase panels: the page shows through as each one lifts */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLS }, (_, k) => (
          <motion.div
            key={k}
            className="h-full flex-1 bg-bg"
            initial={false}
            animate={phase === "exit" ? { y: "-100%" } : { y: 0 }}
            transition={{ duration: 0.55, delay: k * 0.045, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => k === COLS - 1 && phase === "exit" && setPhase("done")}
          />
        ))}
      </div>

      <motion.div
        animate={{ opacity: phase === "exit" ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 overflow-hidden text-ink"
      >
        {/* glow + track floor */}
        <div
          className="pointer-events-none absolute left-1/2 top-[30%] h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500"
          style={{ background: `rgb(85 122 147 / ${0.03 + lamps * 0.035})` }}
        />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-azure/10 blur-3xl" />
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] w-full opacity-60" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
          {Array.from({ length: 13 }, (_, i) => (
            <line key={i} x1={50} y1={0} x2={-60 + i * 18.3} y2={40} stroke="var(--line)" strokeWidth="0.15" />
          ))}
          {[6, 13, 22, 33].map((y) => (
            <line key={y} x1={0} y1={y} x2={100} y2={y} stroke="var(--line)" strokeWidth="0.12" />
          ))}
        </svg>

        <p className="eyebrow absolute left-5 top-5 !text-[0.58rem] sm:left-7 sm:top-6">{profile.firstName.toLowerCase()}.dev</p>
        <p className="eyebrow absolute right-5 top-5 text-right !text-[0.58rem] sm:right-7 sm:top-6">
          Lap time
          <span className="mt-1 block font-semibold tabular-nums text-ink">{lap(time)}</span>
        </p>

        <div className="absolute inset-x-0 top-[22%] flex flex-col items-center sm:top-[16%]">
          <div className="flex gap-2 sm:gap-3">
            {Array.from({ length: 5 }, (_, k) => (
              <div key={k} className="grid gap-2 rounded-xl border border-line bg-surface/70 p-2 sm:p-2.5">
                {[0, 1].map((r) => (
                  <span
                    key={r}
                    className="h-7 w-7 rounded-full transition-all duration-200 sm:h-10 sm:w-10"
                    style={
                      k < lamps
                        ? { background: "radial-gradient(circle at 35% 30%, #c9dbe7, #557a93 55%, #2b3540)", boxShadow: "0 0 26px 6px rgb(85 122 147 / 0.55)" }
                        : { background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--lamp-off) 70%, white 8%), var(--lamp-off))" }
                    }
                  />
                ))}
              </div>
            ))}
          </div>

          <h2 className="mt-10 flex flex-wrap justify-center gap-x-[0.25em] px-4 text-center font-display text-[clamp(2.6rem,9vw,7rem)] font-bold leading-none tracking-tight">
            <motion.span initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }} className="text-iris">
              {first}
            </motion.span>
            <motion.span initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.22, duration: 0.6 }} className="text-azure">
              {rest.join(" ")}
            </motion.span>
          </h2>
          <span className="mt-4 h-px w-14 bg-iris" />
          {phase === "out" && (
            <motion.p initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="eyebrow mt-5 !text-iris">
              Lights out — and away we go
            </motion.p>
          )}
        </div>

        <p className="absolute bottom-7 left-5 font-display text-6xl font-bold text-iris sm:left-7 sm:text-8xl">
          <Odometer value={pct} />
          <span className="align-top text-2xl sm:text-3xl">%</span>
        </p>
        <p className="eyebrow absolute bottom-9 right-5 text-right !text-[0.58rem] sm:right-7">
          Press and hold
          <span className="block">to boost</span>
        </p>
        <span className="absolute bottom-0 left-0 h-[2px] bg-iris shadow-[0_0_12px_rgb(85_122_147/0.8)]" style={{ width: `${pct}%` }} />
      </motion.div>
    </div>
  );
}
