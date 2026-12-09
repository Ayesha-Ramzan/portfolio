import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { profile } from "@/data/profile";

/** Closing call to action used at the end of every inner page. */
export default function PageCta({ title = "Let's build what's next.", text }: { title?: string; text?: string }) {
  return (
    <section className="mx-auto max-w-[90rem] px-5 pb-24 sm:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-line-2 bg-gradient-to-br from-raise to-surface p-8 sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-iris/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-azure/10 blur-3xl" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.02] tracking-tight">{title}</h2>
            <p className="mt-4 text-lg text-muted">
              {text ?? "Tell me what you're building. I'll come back within a day with a clear plan, a realistic timeline and an honest quote."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="group inline-flex items-center gap-4 rounded-full bg-cta py-2 pl-6 pr-2 font-semibold text-cta-ink transition hover:-translate-y-0.5">
              Start a project
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cta-ink text-cta transition group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
            <a href={`mailto:${profile.email}`} className="inline-flex items-center rounded-full border border-line-2 px-6 py-3 font-semibold transition hover:border-iris">
              Email me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
