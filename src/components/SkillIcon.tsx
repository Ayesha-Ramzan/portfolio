import { brandIcons as map } from "@/data/brand-icons";

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Brand mark for a skill, or a monogram tile when there is no public mark for it. */
export default function SkillIcon({ name, className = "h-10 w-10" }: { name: string; className?: string }) {
  const icon = map[key(name)];
  if (!icon) {
    return (
      <span className={`grid place-items-center rounded-xl border border-line-2 font-mono text-sm font-bold text-azure ${className}`}>
        {name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase()}
      </span>
    );
  }
  // very dark brand colours (Next.js, Vercel…) follow the text colour instead
  const dark = parseInt(icon.hex, 16) < 0x333333;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d={icon.path} fill={dark ? "currentColor" : `#${icon.hex}`} />
    </svg>
  );
}
