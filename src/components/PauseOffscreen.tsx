"use client";

import { useEffect } from "react";

/**
 * Pauses every CSS animation inside page sections that are off screen (marquees, floating shards,
 * the robot's breathing...), so an idle page costs next to no CPU. Sections are tagged with
 * data-offscreen and globals.css sets animation-play-state: paused under it.
 */
export default function PauseOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
          else e.target.setAttribute("data-offscreen", "");
        }
      },
      { rootMargin: "100px 0px" },
    );
    const watch = () => document.querySelectorAll("main > section, main > div > section, main > div, footer").forEach((el) => io.observe(el));
    watch();
    // pages can mount sections after hydration (e.g. streamed project pages)
    const mo = new MutationObserver(watch);
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
