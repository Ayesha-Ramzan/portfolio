"use client";

import { useEffect, useState } from "react";

type Props = { size?: number; speaking?: boolean; className?: string };

const SAND = "#d8c3a5"; // the cursor's colour
const SLATE = "#2b3540";

/**
 * Aira: a friendly chat-bot mark. A round head with headphones and antennae, a smiling face and a
 * speech-bubble tail, in the same sand as the cursor. The eyes blink on a timer, and the mouth
 * opens while she is answering.
 */
export default function AiraAvatar({ size = 56, speaking = false, className = "" }: Props) {
  const [shut, setShut] = useState(false);
  useEffect(() => {
    let off = 0;
    const t = window.setInterval(() => {
      setShut(true);
      off = window.setTimeout(() => setShut(false), 140);
    }, 4500);
    return () => {
      window.clearInterval(t);
      window.clearTimeout(off);
    };
  }, []);

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Aira, Ayesha's AI assistant" className={className}>
      {/* antennae */}
      <path d="M17 38v-14M103 38v-14" stroke={SAND} strokeWidth="5" strokeLinecap="round" />
      {/* ear pieces (headphones) */}
      <rect x="7" y="40" width="13" height="30" rx="6.5" fill={SAND} />
      <rect x="100" y="40" width="13" height="30" rx="6.5" fill={SAND} />
      {/* head with a speech-bubble tail */}
      <path
        d="M60 12C33 12 17 28 17 52s16 40 43 40c3 0 6-.3 9-.8L88 106l-4-18c10-7 19-19 19-36C103 28 87 12 60 12Z"
        fill={SAND}
      />
      {/* face plate */}
      <rect x="27" y="33" width="66" height="40" rx="20" fill="#ffffff" fillOpacity="0.92" />
      {/* eyes: happy arcs that close for a blink */}
      <g style={{ transformBox: "fill-box", transformOrigin: "center", transform: shut ? "scaleY(0.15)" : "none", transition: "transform 80ms" }}>
        <path d="M40 54q7-9 14 0M66 54q7-9 14 0" stroke={SLATE} strokeWidth="4.2" fill="none" strokeLinecap="round" />
      </g>
      {/* mouth: a small smile, a rounded open mouth while speaking */}
      {speaking ? (
        <ellipse cx="60" cy="63" rx="6" ry="4.5" fill={SLATE}>
          <animate attributeName="ry" values="2.5;5;2.5" dur="0.5s" repeatCount="indefinite" />
        </ellipse>
      ) : (
        <path d="M53 62q7 7 14 0" stroke={SLATE} strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}
