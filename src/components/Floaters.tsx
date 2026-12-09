"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

type Pos = { x: MotionValue<number>; y: MotionValue<number> };

/** A faceted two-tone shard that tumbles slowly in 3D and drifts against the pointer. */
function Shard({ pos, shape, className, depth, spin, delay = 0 }: { pos: Pos; shape: string; className: string; depth: number; spin: number; delay?: number }) {
  const x = useTransform(pos.x, (v) => v * depth);
  const y = useTransform(pos.y, (v) => v * depth * 0.7);
  return (
    <motion.div style={{ x, y, perspective: 700 }} className={`pointer-events-none absolute ${className}`} aria-hidden>
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, duration: 1 }}
        className="relative h-full w-full"
      >
        {/* the tumble runs in CSS on the compositor, not in JavaScript every frame */}
        <span className="shard-tumble absolute inset-0" style={{ animationDuration: `${spin * 1.4}s` }}>
        <span className="absolute inset-0" style={{ clipPath: shape, background: "linear-gradient(135deg, var(--shard-a), var(--shard-a2))" }} />
        <span className="absolute inset-0" style={{ clipPath: shape, background: "linear-gradient(315deg, var(--shard-b), var(--shard-b2))", transform: "translateZ(1px)", mixBlendMode: "multiply", opacity: 0.85, WebkitMaskImage: "linear-gradient(100deg, transparent 48%, #000 49%)", maskImage: "linear-gradient(100deg, transparent 48%, #000 49%)" }} />
        <span className="absolute inset-0 opacity-70" style={{ clipPath: shape, background: "linear-gradient(120deg, rgb(255 255 255 / 0.28), transparent 40%)" }} />
        </span>
      </motion.div>
    </motion.div>
  );
}

/** A glossy sphere that bobs in place and drifts against the pointer. */
function Orb({ pos, color, size, className, depth, delay = 0 }: { pos: Pos; color: "green" | "blue"; size: number; className: string; depth: number; delay?: number }) {
  const x = useTransform(pos.x, (v) => v * depth);
  const y = useTransform(pos.y, (v) => v * depth);
  const base = color === "green" ? ["#efe2cd", "#d8c3a5", "#9c8462"] : ["#a9c4d6", "#557a93", "#2b3540"];
  return (
    <motion.span style={{ x, y, width: size, height: size }} className={`pointer-events-none absolute ${className}`} aria-hidden>
      <span
        className="bob block h-full w-full rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${base[0]} 14%, ${base[1]} 55%, ${base[2]} 100%)`,
          boxShadow: `0 ${size * 0.45}px ${size * 0.6}px -${size * 0.2}px ${base[2]}66, inset -${size * 0.1}px -${size * 0.12}px ${size * 0.25}px ${base[2]}aa`,
          animationDuration: `${5 + delay}s`,
          animationDelay: `${delay}s`,
        }}
      />
    </motion.span>
  );
}

export default function Floaters({ x, y }: Pos) {
  const pos = { x, y };
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      {/* big olive/grey shard, top right */}
      <Shard pos={pos} depth={-46} spin={16} delay={0.4} className="right-[0.5%] top-[11%] h-[min(10vw,8rem)] w-[min(10vw,8rem)] opacity-60" shape="polygon(8% 4%, 96% 28%, 70% 96%)" />
      {/* diamond, bottom left */}
      <Shard pos={pos} depth={34} spin={19} delay={0.7} className="-bottom-[6%] -left-[2%] h-[min(14vw,11rem)] w-[min(14vw,11rem)] opacity-60" shape="polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" />
      {/* small shard, bottom right */}
      <Shard pos={pos} depth={-26} spin={13} delay={1} className="-bottom-[5%] right-[2%] h-[min(11vw,8.5rem)] w-[min(11vw,8.5rem)] opacity-60" shape="polygon(0% 100%, 60% 0%, 100% 100%)" />

      <Orb pos={pos} color="blue" size={16} depth={-30} className="left-[40%] top-[14%]" />
      <Orb pos={pos} color="green" size={20} depth={36} className="right-[24%] top-[22%]" delay={0.3} />
      <Orb pos={pos} color="blue" size={18} depth={-40} className="right-[9%] bottom-[16%]" delay={0.9} />
    </div>
  );
}
