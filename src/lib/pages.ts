"use client";

import { usePathname } from "next/navigation";

/** Stand-alone pages, listed in the menu and the footer. */
/** Legal pages, listed in the footer. Section pages come from `sections` (lib/sections.ts). */
export const pages = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

/** Link to a home-page section that also works from the other pages. */
export function useSectionHref() {
  const home = usePathname() === "/";
  return (id: string) => (home ? `#${id}` : `/#${id}`);
}
