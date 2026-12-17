"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Check, ChevronDown, Copy, Mail, MapPin, Phone, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { live, marketplaces, profileGroups } from "@/data/links";
import { profile } from "@/data/profile";
import { contactBudgets, contactLimits, contactReasons, defaultContactBudget } from "@/lib/contact";
import { pages } from "@/lib/pages";
import { sections } from "@/lib/sections";
import { GithubIcon, InstagramIcon, LinkedinIcon, XIcon } from "./BrandIcons";
import BrandMark from "./BrandMark";
import { Logo } from "./Nav";
import { Reveal, SectionHead } from "./ui";

export const socialsList = [
  { href: profile.socials.github, label: "GitHub", Icon: GithubIcon },
  { href: profile.socials.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  { href: profile.socials.x, label: "X", Icon: XIcon },
  { href: profile.socials.instagram, label: "Instagram", Icon: InstagramIcon },
];

/**
 * Live Lahore time. Ticks only while it is on screen (every second with seconds, every 15 s without),
 * and lives in its own tiny component so nothing else re-renders.
 */
function Clock({ seconds = false }: { seconds?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const fmt = () =>
      setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), timeZone: profile.timezone }).format(new Date()));
    let t = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(t);
      if (e.isIntersecting) {
        fmt();
        t = window.setInterval(fmt, seconds ? 1000 : 15000);
      }
    });
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      window.clearInterval(t);
    };
  }, [seconds]);
  return <span ref={ref}>{time}</span>;
}

const WhatsappIcon = ({ className }: { className?: string }) => <BrandMark brand="whatsapp" className={className} mono />;

const field = "w-full rounded-xl border border-line bg-bg px-4 pb-2.5 pt-6 text-sm outline-none transition focus:border-iris";

export default function Contact() {
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed" | null>(null);
  const [budget, setBudget] = useState(defaultContactBudget);
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const submission = useRef<{ body: string; id: string } | null>(null);

  useEffect(() => {
    if (copyStatus !== "copied") return;
    const timeout = window.setTimeout(() => setCopyStatus(null), 1800);
    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    setSent(false);
    if (!name || !message) {
      setFormError("Enter your name and a message.");
      return;
    }
    setFormError("");
    setSending(true);
    try {
      const body = JSON.stringify({
        name,
        email: f.get("email"),
        reason: f.get("reason") ?? "",
        budget,
        subject: f.get("subject"),
        message,
      });
      if (submission.current?.body !== body) {
        submission.current = { body, id: crypto.randomUUID() };
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": submission.current.id,
        },
        body,
      });
      if (response.status !== 204) {
        const result = await response.json();
        setFormError(result.error || "Could not send your message. Please try again.");
        return;
      }
      form.reset();
      setBudget(defaultContactBudget);
      submission.current = null;
      setSent(true);
    } catch {
      setFormError("Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const channels = [
    { label: "New project", value: profile.email, note: "Quotes, scopes and collaborations", href: `mailto:${profile.email}`, Icon: Mail, copy: true },
    { label: "LinkedIn", value: "ayshramzan", note: "Experience and certificates", href: profile.socials.linkedin, Icon: LinkedinIcon },
    { label: "GitHub", value: "Ayesha-Ramzan", note: "Open-source projects and tools", href: profile.socials.github, Icon: GithubIcon },
    ...(profile.phone ? [{ label: "Phone", value: profile.phone, note: "Mon–Sat · 10:00–20:00 PKT", href: `tel:${profile.phone.replace(/\s/g, "")}`, Icon: Phone }] : []),
    ...(profile.whatsapp ? [{ label: "WhatsApp", value: "Message directly", note: "Quickest for short questions", href: `https://wa.me/${profile.whatsapp}`, Icon: WhatsappIcon }] : []),
    ...(profile.bookingUrl ? [{ label: "Book a call", value: "Zoom / Google Meet", note: "Free 20-minute discovery call", href: profile.bookingUrl, Icon: CalendarDays }] : []),
  ];

  return (
    <section id="contact" className="relative mx-auto max-w-[90rem] overflow-hidden px-5 py-24 sm:px-8 md:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-iris/[0.08] blur-3xl" />
      <SectionHead
        sid="contact"
        title="Let's build something that"
        accent="works."
        deck="A project, a collaboration or just a question — write below or pick a channel. I read everything personally."
      />
      <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <Reveal className="space-y-3">
          {channels.map(({ label, value, note, href, Icon, copy }) => (
            <div key={label} className="card group flex items-center gap-4 p-4 transition hover:border-iris/40">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-bg">
                <Icon className="h-4 w-4" />
              </span>
              <a href={href} target={copy ? undefined : "_blank"} rel="noreferrer" className="min-w-0 flex-1">
                <span className="eyebrow block !text-[0.55rem]">{label}</span>
                <span className="block truncate font-medium transition group-hover:text-iris">{value}</span>
                <span className="block truncate text-xs text-muted">
                  {copy && copyStatus ? (
                    <span role="status">{copyStatus === "copied" ? "Email copied" : "Could not copy email"}</span>
                  ) : note}
                </span>
              </a>
              {copy ? (
                <button
                  aria-label="Copy email"
                  onClick={copyEmail}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:text-iris"
                >
                  {copyStatus === "copied" ? <Check className="h-4 w-4 text-iris" /> : <Copy className="h-4 w-4" />}
                </button>
              ) : (
                <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:rotate-45 group-hover:text-iris" />
              )}
            </div>
          ))}
          <div className="card p-4">
            <p className="eyebrow !text-[0.55rem]">Based in</p>
            <p className="mt-1 flex items-center gap-1.5 font-medium">
              <MapPin className="h-3.5 w-3.5 text-iris" /> {profile.location}
            </p>
            <p className="mt-0.5 font-mono text-xs text-muted">
              <span className="text-ink"><Clock /></span> PKT · works remotely worldwide
            </p>
          </div>
          <div className="flex gap-2 pt-2">
            {socialsList.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-iris hover:text-iris">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form method="post" onSubmit={submit} onInput={() => { setFormError(""); setSent(false); }} aria-busy={sending} className="relative space-y-3 overflow-hidden rounded-3xl border border-line-2 bg-surface p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-iris/10 blur-3xl" />
            <fieldset disabled={sending} className="min-w-0 space-y-3">
              <div className="relative grid gap-3 sm:grid-cols-2">
                <Field name="name" label="Your name" required />
                <Field name="email" label="Email" type="email" required />
              </div>
              <div className="relative grid gap-3 sm:grid-cols-2">
                <label className="relative block">
                  <span className="eyebrow absolute left-4 top-2 !text-[0.52rem]">Reason</span>
                  <select name="reason" defaultValue="" className={`${field} appearance-none`}>
                    <option value="" disabled>
                      Select a reason
                    </option>
                    {contactReasons.map((reason) => (
                      <option key={reason}>{reason}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                </label>
                <Field name="subject" label="Subject" />
              </div>
              <label className="relative block">
                <span className="eyebrow absolute left-4 top-2 !text-[0.52rem]">Message *</span>
                <textarea name="message" required maxLength={contactLimits.message} rows={5} className={`${field} resize-none`} />
              </label>
              <fieldset className="relative">
                <legend className="eyebrow mb-2 !text-[0.55rem]">Estimated budget</legend>
                <div className="flex flex-wrap gap-2">
                  {contactBudgets.map((option) => (
                    <button
                      type="button"
                      key={option}
                      aria-pressed={budget === option}
                      onClick={() => { setBudget(option); setSent(false); }}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${budget === option ? "pill-on" : "border-line text-muted hover:text-ink"}`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
            </fieldset>
            <div className="relative flex flex-wrap items-center gap-3 pt-2">
              {formError && <p role="alert" className="text-sm font-medium text-ink">{formError}</p>}
              {sent && <p role="status" className="text-sm font-medium text-ink">Your message was sent.</p>}
              <button type="submit" disabled={sending} className="btn-go group ml-auto px-6 py-3 disabled:cursor-wait disabled:opacity-70">
                {sending ? "Sending…" : "Send"} <Send className="h-4 w-4 transition group-hover:translate-x-1" />
              </button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

function Field({ name, label, type = "text", required }: { name: "name" | "email" | "subject"; label: string; type?: string; required?: boolean }) {
  return (
    <label className="relative block">
      <span className="eyebrow absolute left-4 top-2 !text-[0.52rem]">
        {label}
        {required && " *"}
      </span>
      <input name={name} type={type} required={required} maxLength={contactLimits[name]} className={field} />
    </label>
  );
}

/** The name drawn as a giant outline, the stroke running green → blue, traced in when it scrolls into view. */
function OutlineName() {
  const name = profile.name.toUpperCase();
  return (
    <div className="overflow-hidden border-t border-line px-3 py-8 sm:px-6" aria-hidden>
      <svg viewBox={`0 0 ${name.length * 62} 100`} className="h-auto w-full">
        <defs>
          <linearGradient id="ft-name" x1="0" x2="1">
            <stop offset="0" stopColor="var(--iris)" />
            <stop offset="0.5" stopColor="var(--ink)" />
            <stop offset="1" stopColor="var(--azure)" />
          </linearGradient>
        </defs>
        <motion.text
          x="50%"
          y="86"
          textAnchor="middle"
          textLength={name.length * 60}
          lengthAdjust="spacingAndGlyphs"
          className="font-display"
          style={{ fontSize: 104, fontWeight: 700, letterSpacing: "0.02em" }}
          fill="transparent"
          stroke="url(#ft-name)"
          strokeWidth={1.3}
          strokeDasharray={900}
          initial={{ strokeDashoffset: 900, fillOpacity: 0 }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {name}
        </motion.text>
      </svg>
    </div>
  );
}

export function Footer() {
  const groups = [{ title: "Hire me", note: "Freelance marketplaces and job profiles.", links: marketplaces }, ...profileGroups].map((g) => ({ ...g, links: live(g.links) })).filter((g) => g.links.length);
  const linkCount = groups.reduce((n, g) => n + g.links.length, 0);
  const col = "eyebrow-head !text-[0.6rem] !text-muted";
  return (
    <footer className="relative overflow-hidden border-t border-line">
      {/* call to action */}
      <div className="relative mx-auto grid max-w-[90rem] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-azure/10 blur-3xl" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2 !text-[0.6rem]">
            <span className="h-1.5 w-1.5 rounded-full bg-iris" /> {profile.available ? "Available for new work" : "Booked right now"} · <span className="tabular-nums text-ink"><Clock seconds /></span> PKT
          </p>
          <p className="mt-5 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-none tracking-tight">Have an idea?</p>
          <a href={`mailto:${profile.email}`} className="grad mt-2 block break-all font-display text-[clamp(1.6rem,4.6vw,3.6rem)] font-semibold leading-tight tracking-tight">
            {profile.email}
          </a>
          <div className="mt-7 flex flex-wrap gap-2">
            {profile.bookingUrl ? (
              <a href={profile.bookingUrl} target="_blank" rel="noreferrer" className="btn-go px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                <CalendarDays className="h-3 w-3" /> Book a call
              </a>
            ) : (
              <Link href="/contact" className="btn-go px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                ● Start a project
              </Link>
            )}
            {profile.whatsapp && (
              <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                <BrandMark brand="whatsapp" className="h-3 w-3" mono /> WhatsApp
              </a>
            )}
            {profile.phone && (
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
                <Phone className="h-3 w-3" /> {profile.phone}
              </a>
            )}
            <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
              <LinkedinIcon className="h-3 w-3" /> LinkedIn
            </a>
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-2 font-mono text-[0.6rem] uppercase tracking-wider">
              <GithubIcon className="h-3 w-3" /> GitHub
            </a>
          </div>
        </div>
        <motion.div
          initial={{ rotate: -20, opacity: 0, scale: 0.8 }}
          whileInView={{ rotate: 0, opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          className="relative hidden lg:block"
        >
          <Logo className="h-44 w-44 drop-shadow-[0_20px_40px_rgb(85_122_147/0.35)]" />
        </motion.div>
      </div>

      {/* directory */}
      <div className="mx-auto grid max-w-[90rem] gap-12 border-t border-line px-5 py-14 sm:px-8 md:grid-cols-[0.7fr_1.6fr_0.9fr]">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-1">
          <div>
            <p className={col}>Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <Link href={s.href} className="group flex items-center gap-3 text-ink/80 transition hover:text-ink">
                    <span className="font-mono text-[0.6rem] text-iris">{s.index}</span>
                    <span className="transition group-hover:translate-x-1">{s.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={col}>Legal</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {pages.map((pg) => (
                <li key={pg.href}>
                  <Link href={pg.href} className="group flex items-center gap-3 text-ink/80 transition hover:text-ink">
                    <span className="h-px w-4 bg-line-2 transition-all group-hover:w-7 group-hover:bg-iris" />
                    {pg.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <p className={col}>Elsewhere · official profiles</p>
            <span className="font-mono text-[0.62rem] text-muted">{linkCount} links</span>
          </div>
          <div className="mt-5 space-y-6">
            {groups.map((g) => (
              <div key={g.title}>
                <p className="text-sm">
                  <b className="font-semibold">{g.title}</b> <span className="ml-2 text-xs text-muted">{g.note}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {g.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={l.label}
                      data-cursor-label={l.label}
                      className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-surface/60 transition hover:-translate-y-0.5 hover:border-iris"
                    >
                      <BrandMark brand={l.brand} className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className={col}>Direct</p>
          <ul className="mt-4 space-y-4 text-sm">
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-iris">{profile.email}</a>
              <p className="text-xs text-muted">New projects &amp; questions</p>
            </li>
            {profile.phone && (
              <li>
                <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="hover:text-iris">{profile.phone}</a>
                <p className="text-xs text-muted">Phone{profile.whatsapp ? " · WhatsApp" : ""}</p>
              </li>
            )}
            <li>
              {profile.location}
              <p className="text-xs text-muted">Remote-first · Asia/Karachi (UTC+5)</p>
            </li>
          </ul>
        </div>
      </div>

      <OutlineName />

      <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-5 py-6 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 {profile.name}. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
