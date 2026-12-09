"use client";

import { useEffect, useState } from "react";

type Props = { size?: number; speaking?: boolean; className?: string };

/** Aira: the portfolio's assistant. An original illustrated character. */
export default function AiraAvatar({ size = 56, speaking = false, className = "" }: Props) {
  // a blink every few seconds, driven by a timer: an SVG animation would wake the page every frame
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
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="Aira, Ayesha's AI assistant"
      className={className}
    >
      <defs>
        <linearGradient id="aira-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dff5d6" />
          <stop offset="1" stopColor="#d9e5ff" />
        </linearGradient>
        <linearGradient id="aira-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f97ff" />
          <stop offset="1" stopColor="#3e6ee8" />
        </linearGradient>
        <clipPath id="aira-clip">
          <circle cx="60" cy="60" r="60" />
        </clipPath>
      </defs>
      <g clipPath="url(#aira-clip)">
        <rect width="120" height="120" fill="url(#aira-bg)" />
        {/* top */}
        <path d="M14 120c4-22 22-32 46-32s42 10 46 32z" fill="#f4f1ff" />
        {/* hijab: outer drape */}
        <path d="M60 18c-24 0-38 18-38 42 0 14 4 24 8 32-6 8-12 16-14 28h88c-2-12-8-20-14-28 4-8 8-18 8-32 0-24-14-42-38-42z" fill="url(#aira-hair)" />
        <path d="M30 92c10 8 20 12 30 12s20-4 30-12c6 8 10 16 12 28H18c2-12 6-20 12-28z" fill="#4a78ee" />
        <path d="M40 100c6 6 13 9 20 9M78 98c-4 6-10 10-17 12" stroke="#2f5cd4" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
        {/* hijab inner band */}
        <path d="M60 30c-17 0-27 13-27 30 0 6 1 11 3 16h48c2-5 3-10 3-16 0-17-10-30-27-30z" fill="#f4f1ff" />
        {/* face */}
        <path d="M60 34c-14 0-23 11-23 26 0 16 10 28 23 28s23-12 23-28c0-15-9-26-23-26z" fill="#f2c4a5" />
        {/* hijab edge framing the face */}
        <path d="M60 30c-17 0-27 13-27 30 0 18 12 32 27 32s27-14 27-32c0-17-10-30-27-30z" fill="none" stroke="url(#aira-hair)" strokeWidth="4" />
        {/* pin */}
        <circle cx="82" cy="80" r="2.6" fill="#ff6b4a" />
        {/* brows */}
        <path d="M45 54q5-3 10 0M65 54q5-3 10 0" stroke="#2b1d2f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* eyes */}
        <g style={{ transformBox: "fill-box", transformOrigin: "center", transform: shut ? "scaleY(0.1)" : "none" }}>
          <ellipse cx="50" cy="62" rx="3.2" ry="3.8" fill="#1a1220" />
          <ellipse cx="70" cy="62" rx="3.2" ry="3.8" fill="#1a1220" />
          <circle cx="51.2" cy="60.6" r="1.1" fill="#fff" />
          <circle cx="71.2" cy="60.6" r="1.1" fill="#fff" />
        </g>
        {/* lashes */}
        <path d="M46 59l-2-1.5M74 59l2-1.5" stroke="#1a1220" strokeWidth="1.4" strokeLinecap="round" />
        {/* cheeks */}
        <ellipse cx="45" cy="70" rx="4.5" ry="2.6" fill="#ff8f7a" opacity="0.35" />
        <ellipse cx="75" cy="70" rx="4.5" ry="2.6" fill="#ff8f7a" opacity="0.35" />
        {/* nose */}
        <path d="M60 64q-1.5 5 1 6" stroke="#c98d70" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* mouth */}
        {speaking ? (
          <ellipse cx="60" cy="76" rx="4.2" ry="3" fill="#b4374f">
            <animate attributeName="ry" values="1.2;3.2;1.6;2.8;1.2" dur="0.7s" repeatCount="indefinite" />
          </ellipse>
        ) : (
          <path d="M54 75q6 5 12 0" stroke="#b4374f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
