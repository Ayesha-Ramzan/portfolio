import type { Metadata } from "next";
import AboutFull from "@/components/AboutFull";
import PageCta from "@/components/PageCta";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "About",
  description: "Ayesha Ramzan: AI engineer and full-stack developer from Lahore, building agents, WhatsApp automation and web apps.",
};

export default function AboutPage() {
  return (
    <PageShell>
      <AboutFull />
      <PageCta />
    </PageShell>
  );
}
