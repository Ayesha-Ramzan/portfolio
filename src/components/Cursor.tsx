"use client";

import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/prefs";

/**
 * Custom cursor: a glossy yellow ball with two eyes. The eyes look where the pointer is heading,
 * it blinks now and then, squashes on press and swells (with an optional label) over interactive things.
 */
export default function Cursor() {
  const ball = useRef<HTMLDivElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    let x = -100, y = -100, bx = -100, by = -100, lx = 0, ly = 0, ex = 0, ey = 0, raf = 0;
    let target: Element | null = null;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      // first move: appear at the pointer instead of flying in from the corner
      if (bx === -100) { bx = lx = x; by = ly = y; }
      setOn(true);
      if (!raf) raf = requestAnimationFrame(loop);
      check(e.target);
    };
    const check = (el: EventTarget | null) => {
      const t = ((el as Element | null)?.closest?.("a, button, [role=button], [role=tab], [data-cursor], [data-cursor-label], input, textarea, select, label, summary") ?? null) as Element | null;
      if (t !== target) {
        target = t;
        const field = !!t && t.matches("input, textarea, select");
        setHover(!!t && !field);
        setLabel(t?.getAttribute("data-cursor-label") ?? "");
        if (t && !field) sfx("tick");
      }
    };
    const loop = () => {
      // ball trails the pointer a little
      bx += (x - bx) * 0.4;
      by += (y - by) * 0.4;
      // eyes look along the pointer's velocity, easing back to centre when it stops
      const vx = x - lx, vy = y - ly;
      lx = x; ly = y;
      const len = Math.hypot(vx, vy);
      const tx = len > 0.6 ? (vx / len) * Math.min(3.2, len * 0.5) : 0;
      const ty = len > 0.6 ? (vy / len) * Math.min(3.2, len * 0.5) : 0;
      ex += (tx - ex) * 0.2;
      ey += (ty - ey) * 0.2;
      if (ball.current) ball.current.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      if (eyes.current) eyes.current.style.transform = `translate(${ex}px, ${ey}px)`;
      // settle: stop the loop once the ball has caught up and the eyes are centred
      const busy = Math.abs(x - bx) > 0.3 || Math.abs(y - by) > 0.3 || Math.abs(ex) > 0.05 || Math.abs(ey) > 0.05 || len > 0;
      raf = busy ? requestAnimationFrame(loop) : 0;
    };
    const leave = () => setOn(false);
    const pd = () => setDown(true);
    const pu = () => setDown(false);

    // blink every few seconds (timer + direct style, so nothing animates between blinks)
    let shut = 0;
    const blink = window.setInterval(() => {
      const kids = eyes.current?.querySelectorAll<HTMLElement>("span");
      if (!kids?.length || document.hidden) return;
      kids.forEach((k) => (k.style.transform = "scaleY(0.15)"));
      shut = window.setTimeout(() => kids.forEach((k) => (k.style.transform = "")), 130);
    }, 3200);

    const over = (e: PointerEvent) => check(e.target);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", pd);
    window.addEventListener("pointerup", pu);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(blink);
      window.clearTimeout(shut);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
    };
  }, []);

  return (
    <div aria-hidden className={`pointer-events-none fixed inset-0 z-[200] transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}>
      <div ref={ball} className="absolute left-0 top-0 will-change-transform">
        <div
          className="relative rounded-full transition-[width,height,transform] duration-150 ease-out"
          style={{
            width: hover ? 44 : 26,
            height: hover ? 44 : 26,
            transform: `translate(-50%, -50%) scale(${down ? 0.82 : 1}, ${down ? 0.72 : 1})`,
            background: "radial-gradient(circle at 34% 28%, #fbf6ee 0%, #e6d6be 36%, #d8c3a5 70%, #a68c66 100%)",
            boxShadow: "0 6px 14px -4px rgb(43 53 64 / 0.45), inset -2px -3px 5px rgb(120 96 62 / 0.35)",
          }}
        >
          <div ref={eyes} className="absolute inset-0 grid place-items-center">
            <div className="flex gap-[18%]" style={{ gap: hover ? 8 : 5 }}>
              {[0, 1].map((k) => (
                <span
                  key={k}
                  className="block origin-center rounded-full bg-[#2b3540]"
                  style={{ width: hover ? 6 : 4, height: hover ? 8 : 5 }}
                />
              ))}
            </div>
          </div>
          {label && (
            <span className="absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-widest text-bg">
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
