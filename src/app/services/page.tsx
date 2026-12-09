import type { Metadata } from "next";
import Marketplaces from "@/components/Marketplaces";
import PageCta from "@/components/PageCta";
import PageShell from "@/components/PageShell";
import Services from "@/components/Services";

export const metadata: Metadata = {
  title: "Services",
  description: "Agentic AI, chatbots, WhatsApp automation, full-stack web apps, Python APIs and voice assistants: how Ayesha Ramzan can help.",
};

export default function ServicesPage() {
  return (
    <PageShell>
      <Services />
      <Marketplaces />
      <PageCta />
    </PageShell>
  );
}
