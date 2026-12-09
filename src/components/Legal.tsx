import type { ReactNode } from "react";

/** Readable long-form layout for the legal pages. */
export function Legal({ updated, children }: { updated: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-28 sm:px-8">
      <p className="eyebrow mb-10">Last updated · {updated}</p>
      <div className="max-w-3xl space-y-10 text-[1.05rem] leading-relaxed text-ink/85 [&_a]:text-iris [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </div>
    </div>
  );
}
