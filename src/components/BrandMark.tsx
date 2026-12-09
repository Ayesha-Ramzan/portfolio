import { brands } from "@/data/brand-marks";
import { LinkedinIcon } from "./BrandIcons";

/** A brand's own mark in its colour (very dark marks follow the text colour). */
export default function BrandMark({ brand, className = "h-5 w-5", mono = false }: { brand: string; className?: string; mono?: boolean }) {
  if (brand === "linkedin") return <LinkedinIcon className={`${className} ${mono ? "" : "text-[#0a66c2]"}`} />;
  const b = brands[brand];
  if (!b) return <span className={`grid place-items-center font-mono text-[0.6rem] font-bold ${className}`}>{brand.slice(0, 2).toUpperCase()}</span>;
  const dark = parseInt(b.hex, 16) < 0x333333;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d={b.path} fill={mono || dark ? "currentColor" : `#${b.hex}`} />
    </svg>
  );
}
