"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/prefs";
import { sections } from "@/lib/sections";

const labels: Record<string, string> = Object.fromEntries([["top", "Home"], ...sections.map((s) => [s.id, s.label])]);

/**
 * Section jump: clicking an in-page link wipes a full-screen title card across,
 * jumps while it covers the page, then wipes away.
 */
export default function Jump() {
  const [title, setTitle] = useState<string | null>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    let scrollTimer: number | undefined;
    let dismissTimer: number | undefined;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element)?.closest?.("a[href^='#']");
      if (!(a instanceof HTMLAnchorElement)) return;
      const id = a.hash.slice(1);
      const el = id === "top" ? document.body : document.getElementById(id);
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      sfx("whoosh");
      setTitle(labels[id] ?? id);
      setN((k) => k + 1);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(dismissTimer);
      scrollTimer = window.setTimeout(() => {
        if (location.hash !== a.hash) history.pushState(history.state, "", a.hash);
        el.scrollIntoView({ behavior: "instant" });
        if (!el.hasAttribute("tabindex")) {
          el.setAttribute("tabindex", "-1");
          el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
        }
        el.focus({ preventScroll: true });
      }, 520);
      dismissTimer = window.setTimeout(() => setTitle(null), 900);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(scrollTimer);
      window.clearTimeout(dismissTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {title && (
        <motion.div
          key={n}
          initial={{ clipPath: "inset(100% 0 0 0)" }}
          animate={{ clipPath: "inset(0% 0 0 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[90] grid place-items-center bg-bg"
          aria-hidden
        >
          <motion.span
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`font-display text-[clamp(3rem,13vw,10rem)] font-bold uppercase leading-none tracking-tight ${n % 2 ? "text-iris" : "text-azure"}`}
          >
            {title}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
