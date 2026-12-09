import Link from "next/link";
import { certificates, skillGroups } from "@/data/profile";
import { projectsForSkill } from "@/lib/match";
import SkillIcon from "./SkillIcon";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const certsFor = (skill: string) => {
  const k = norm(skill);
  return certificates.filter((c) => c.skills?.some((s) => norm(s).startsWith(k) || k.startsWith(norm(s))));
};

/** Every skill, grouped: what it is used for, the projects that use it and the certificates behind it. */
export default function SkillsMatrix() {
  return (
    <section className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8">
      <p className="eyebrow-head">In detail</p>
      <h2 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.05] tracking-tight">Every skill, and where it shows up</h2>
      <div className="mt-12 space-y-14">
        {skillGroups.map((g) => (
          <div key={g.name}>
            <div className="flex items-baseline justify-between border-b border-line pb-3">
              <h3 className="font-display text-2xl font-bold">{g.name}</h3>
              <span className="font-mono text-xs text-muted">{String(g.skills.length).padStart(2, "0")} skills</span>
            </div>
            <ul>
              {g.skills.map((s) => {
                const used = projectsForSkill(s.name);
                const certs = certsFor(s.name);
                return (
                  <li key={s.name} className="grid gap-4 border-b border-line py-5 md:grid-cols-[16rem_1fr_14rem] md:items-start">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface">
                        <SkillIcon name={s.name} className="h-6 w-6" />
                      </span>
                      <div>
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-sm text-muted">{s.note}</p>
                      </div>
                    </div>
                    <div>
                      <p className="eyebrow !text-[0.55rem]">Used in · {String(used.length).padStart(2, "0")}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {used.length ? (
                          used.slice(0, 10).map((p) => (
                            <Link key={p.slug} href={`/projects/${p.slug}`} className="rounded-full border border-line bg-surface/60 px-2.5 py-1 text-xs transition hover:border-iris hover:text-iris">
                              {p.name}
                            </Link>
                          ))
                        ) : (
                          <span className="text-sm text-muted">Used day to day across the work.</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="eyebrow !text-[0.55rem]">Certified · {String(certs.length).padStart(2, "0")}</p>
                      <div className="mt-2 space-y-1">
                        {certs.length ? (
                          certs.map((c) => (
                            <Link key={c.title} href="/certificates" className="block text-sm text-ink/80 hover:text-iris">
                              {c.title}
                            </Link>
                          ))
                        ) : (
                          <span className="text-sm text-muted">—</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
