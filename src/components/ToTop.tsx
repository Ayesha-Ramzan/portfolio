"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/prefs";

/** Back-to-top: a small rocket that launches the page back up. */
export default function ToTop() {
  const [show, setShow] = useState(false);
  const [launch, setLaunch] = useState(false);

  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 1.2);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={launch ? { y: -500, opacity: 0 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={launch ? { duration: 0.7, ease: [0.5, 0, 0.75, 0] } : { duration: 0.4 }}
          onAnimationComplete={() => launch && setLaunch(false)}
          onClick={() => {
            sfx("rev");
            setLaunch(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Back to top"
          data-cursor-label="Launch"
          className="group fixed bottom-5 left-5 z-[60] grid h-16 w-14 place-items-center sm:bottom-6 sm:left-6"
        >
          <svg viewBox="0 0 40 64" className="h-full w-full drop-shadow-[0_14px_20px_var(--shadow)]" aria-hidden>
            <defs>
              <linearGradient id="rk-body" x1="0" x2="1">
                <stop offset="0" stopColor="#c9d1de" />
                <stop offset="0.5" stopColor="#f4f6fa" />
                <stop offset="1" stopColor="#8d97a8" />
              </linearGradient>
            </defs>
            <path d="M20 2c8 8 11 18 11 30v12H9V32C9 20 12 10 20 2z" fill="url(#rk-body)" />
            <circle cx="20" cy="24" r="5" fill="#2b3540" stroke="var(--azure)" strokeWidth="2" />
            <path d="M9 34 2 44v6l7-4zM31 34l7 10v6l-7-4z" fill="var(--iris)" />
            <path d="M14 44h12l-2 4H16z" fill="#4a5160" />
            <path className="origin-top transition-transform duration-200 group-hover:scale-y-150" d="M15 48c1 6 3 10 5 14 2-4 4-8 5-14z" fill="#ffb347">
              <animate attributeName="d" dur="0.25s" repeatCount="indefinite" values="M15 48c1 6 3 10 5 14 2-4 4-8 5-14z;M15 48c1 5 3 8 5 11 2-3 4-6 5-11z;M15 48c1 6 3 10 5 14 2-4 4-8 5-14z" />
            </path>
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
