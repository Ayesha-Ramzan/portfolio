"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { profile } from "@/data/profile";
import { sfx } from "@/lib/prefs";

/*
 * The android (public/android-4.webp, background removed, full head) standing in a 4:5 box, fading out at
 * the bottom so it sits on the page itself. Hover or tap the helmet and it dissolves into Ayesha's own face
 * (the avatar illustration) inside a glowing green ring.
 */

// Helmet position inside the 4:5 box, as fractions of its width / height.
// (image is ~0.62 wide per 1 tall, drawn object-contain and centred in the 4:5 box)
const HEAD = { cx: 0.49, cy: 0.175, rx: 0.139, ry: 0.127 };
// Avatar (460 × 460): the hijab is ~170 px wide with the face centred at (233, 150).
const SCALE = 460 / 170;
// the head box is taller than wide by this much (box is 4:5)
const TALL = (HEAD.ry * 5) / (HEAD.rx * 4);

const pct = (n: number) => `${n * 100}%`;
// background already removed; only the legs fade out into the page
const mask = "linear-gradient(to bottom, #000 62%, transparent 96%)";

export default function Robot({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const toggle = (v: boolean) => {
    if (v !== open) sfx(v ? "toggle" : "tick");
    setOpen(v);
  };
  const ease = [0.22, 1, 0.36, 1] as const;
  const head = { left: pct(HEAD.cx - HEAD.rx), top: pct(HEAD.cy - HEAD.ry), width: pct(HEAD.rx * 2), height: pct(HEAD.ry * 2) };

  return (
    <div className={`relative h-full w-full ${className}`}>
      {/* the android, breathing gently, with a light sweep across the armour now and then */}
      <div className="breathe absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: mask, maskImage: mask }}>
        <Image src="/android-4.webp" alt={`${profile.name} as an android`} fill priority sizes="(min-width: 1024px) 26rem, 80vw" className="object-contain object-bottom" />
        <span aria-hidden className="sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent mix-blend-overlay" />
      </div>

      {/* her face, opening over the helmet */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute overflow-hidden rounded-[50%] bg-[#f6e7e2]"
        style={head}
        initial={false}
        animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 0.6 }}
        transition={{ duration: 0.45, ease }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/avatar.png"
          alt=""
          draggable={false}
          className="absolute max-w-none"
          style={{
            width: pct(SCALE),
            left: `calc(50% - ${(233 / 460) * SCALE * 100}%)`,
            top: `calc(50% - ${((150 / 460) * SCALE * 100) / TALL}%)`,
          }}
        />
      </motion.div>

      {/* glow rings round the head and the neck */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute rounded-[50%] border-[3px] border-iris shadow-[0_0_18px_4px_rgb(85_122_147/0.55),inset_0_0_14px_rgb(85_122_147/0.45)]"
        style={{ left: `calc(${head.left} - 6px)`, top: `calc(${head.top} - 6px)`, width: `calc(${head.width} + 12px)`, height: `calc(${head.height} + 12px)` }}
        initial={false}
        animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 1.15 }}
        transition={{ duration: 0.5, ease }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute h-[3%] rounded-[50%] border-[3px] border-iris shadow-[0_0_16px_3px_rgb(85_122_147/0.5)]"
        style={{ left: pct(HEAD.cx - 0.1), width: pct(0.2), top: pct(HEAD.cy + HEAD.ry + 0.01) }}
        initial={false}
        animate={{ opacity: open ? 1 : 0, scaleX: open ? 1 : 0.4 }}
        transition={{ duration: 0.5, delay: 0.1, ease }}
      />

      {/* hover / tap target over the helmet */}
      <button
        type="button"
        aria-label={open ? "Show the android again" : "Reveal her face"}
        aria-pressed={open}
        data-cursor-label={open ? "" : "Peek"}
        onPointerEnter={(e) => e.pointerType === "mouse" && toggle(true)}
        onPointerMove={(e) => e.pointerType === "mouse" && !open && toggle(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && toggle(false)}
        onClick={() => toggle(!open)}
        className="pointer-events-auto absolute rounded-[50%] outline-none"
        style={head}
      />
    </div>
  );
}
