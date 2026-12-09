import type { ReactNode } from "react";
import ChatBot from "./ChatBot";
import { Footer } from "./Contact";
import Cursor from "./Cursor";
import Nav from "./Nav";
import PauseOffscreen from "./PauseOffscreen";
import ToTop from "./ToTop";

/** Frame for the stand-alone pages: same nav, footer, assistant and cursor as the home page. */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Nav />
      <main className="relative min-h-[70svh] pt-24">{children}</main>
      <Footer />
      <ChatBot />
      <ToTop />
      <Cursor />
      <PauseOffscreen />
    </>
  );
}

/** Page heading in the site's style: bold label, big title, a line of deck. */
export function PageHead({ label, title, accent, deck, aside }: { label: string; title: string; accent?: string; deck?: string; aside?: ReactNode }) {
  return (
    <header className="mx-auto flex max-w-[90rem] flex-col gap-8 px-5 pb-12 pt-10 sm:px-8 md:flex-row md:items-end md:justify-between md:pt-16">
      <div className="max-w-4xl">
        <p className="eyebrow-head mb-5 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-iris" /> {label}
        </p>
        <h1 className="font-display text-[clamp(2.8rem,7vw,5.6rem)] font-bold leading-[1] tracking-tight">
          {title} {accent && <span className="grad">{accent}</span>}
        </h1>
        {deck && <p className="mt-6 max-w-2xl text-lg text-muted">{deck}</p>}
      </div>
      {aside}
    </header>
  );
}
