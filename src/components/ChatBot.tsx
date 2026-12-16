"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, X, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AiraAvatar from "./AiraAvatar";
import { assistant } from "@/data/profile";
import { MAX_CHAT_CHARS, MAX_CHAT_MESSAGES, type ChatMessage } from "@/lib/chat";
import { sfx } from "@/lib/prefs";
import { sections } from "@/lib/sections";

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState("Ask me anything about Ayesha");
  // past the hero the launcher shrinks to its avatar so it never sits on content; hover to expand
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const on = () => setCompact(window.scrollY > 320);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const small = compact && !open;
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: assistant.greeting }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  function openChat() {
    sfx("click");
    setOpen(true);
  }

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("open-aira", show);
    // "/" opens the chat from anywhere, unless the visitor is typing
    const slash = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", slash);
    // the launcher's hint follows the section on screen
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const sct = sections.find((x) => x.id === en.target.id);
          setHint(sct ? sct.hint : "Ask me anything about Ayesha");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    ["top", ...sections.map((x) => x.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("open-aira", show);
      window.removeEventListener("keydown", slash);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement;
    const focus = window.setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      if (trigger instanceof HTMLElement && trigger !== document.body && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      } else {
        launcherRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", text: q }];
    setMessages([...history, { role: "assistant", text: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(1).slice(-MAX_CHAT_MESSAGES) }),
        signal: AbortSignal.timeout(35_000),
      });
      if (res.status === 429) {
        setMessages([...history, { role: "assistant", text: await res.text() || "Please wait a minute and try again." }]);
        return;
      }
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", text: acc }]);
      }
      acc += decoder.decode();
      if (!acc.trim()) throw new Error("Empty chat reply");
      setMessages([...history, { role: "assistant", text: acc }]);
    } catch {
      setMessages([
        ...history,
        { role: "assistant", text: "Sorry, I couldn't reach my brain just now. Please try again in a moment." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  const last = messages.at(-1);
  const thinking = busy && last?.role === "assistant" && last.text === "";

  return (
    <>
      <motion.button
        ref={launcherRef}
        aria-expanded={open}
        aria-controls={open ? "aira-chat" : undefined}
        aria-label={open ? "Close chat" : `Ask ${assistant.name}`}
        onClick={() => (open ? setOpen(false) : openChat())}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.4 }}
        data-cursor-label="Ask"
        className={`panel group fixed bottom-5 right-4 z-[70] flex items-center rounded-full py-1.5 pl-1.5 transition-all duration-500 sm:bottom-6 sm:right-6 ${small ? "gap-0 pr-1.5 hover:gap-3 hover:pr-4" : "gap-3 pr-4 max-sm:gap-0 max-sm:pr-1.5"}`}
      >
        <span className="relative">
          {open ? (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-raise">
              <X className="h-4 w-4" />
            </span>
          ) : (
            <AiraAvatar size={36} />
          )}
          <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-iris" />
        </span>
        <span className={`overflow-hidden text-left transition-all duration-500 max-sm:hidden ${small ? "max-w-0 opacity-0 group-hover:max-w-[14rem] group-hover:opacity-100" : "max-w-[14rem] opacity-100"}`}>
          <span className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold leading-tight">
            {assistant.name} <span className="kbd max-sm:hidden">/</span>
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={hint}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="block max-w-[11rem] truncate font-mono text-[0.52rem] uppercase tracking-widest text-muted"
            >
              {open ? "Esc to close" : hint}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="aira-chat"
            role="dialog"
            aria-label={`Chat with ${assistant.name}`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="card fixed bottom-24 right-3 z-[70] !bg-surface flex h-[min(34rem,calc(100dvh-8rem))] w-[calc(100vw-1.5rem)] flex-col overflow-hidden shadow-2xl sm:right-6 sm:w-[24rem]"
          >
            <header className="flex items-center gap-3 border-b border-line bg-gradient-to-r from-iris/10 to-azure/10 px-4 py-3">
              <AiraAvatar size={44} speaking={busy && !thinking} />
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold leading-tight">{assistant.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint" /> Ayesha&apos;s AI assistant
                </p>
              </div>
              <span className="chip !bg-surface"><Sparkles className="h-3 w-3 text-iris" />AI</span>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {messages.map((m, i) =>
                m.role === "assistant" && m.text === "" ? null : (
                  <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
                    {m.role === "assistant" && <AiraAvatar size={26} className="mt-0.5 shrink-0" />}
                    <p
                      className={`max-w-[82%] whitespace-pre-wrap [overflow-wrap:anywhere] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === "user" ? "rounded-br-md bg-iris text-bg" : "rounded-tl-md bg-raise"
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                ),
              )}
              {thinking && (
                <div role="status" aria-label="Aira is thinking" className="flex items-center gap-2">
                  <AiraAvatar size={26} />
                  <span className="flex gap-1 rounded-2xl bg-raise px-3.5 py-3">
                    {[0, 1, 2].map((d) => (
                      <motion.span
                        key={d}
                        className="h-1.5 w-1.5 rounded-full bg-muted"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }}
                      />
                    ))}
                  </span>
                </div>
              )}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {assistant.suggestions.map((s) => (
                    <button key={s} onClick={() => send(s)} className="chip !text-ink transition hover:border-iris hover:text-iris">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-end gap-2 border-t border-line p-3"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_CHAT_CHARS}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder={`Ask ${assistant.name} about Ayesha…`}
                aria-label="Your message"
                className="max-h-28 min-w-0 flex-1 resize-none rounded-xl border border-line bg-bg px-3 py-2.5 text-sm outline-none focus:border-iris"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-iris text-bg transition disabled:opacity-40"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
