import type { Metadata } from "next";
import Contact from "@/components/Contact";
import Marketplaces from "@/components/Marketplaces";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project or ask a question: email, LinkedIn, GitHub or the contact form.",
};

export default function ContactPage() {
  return (
    <PageShell>
      <Contact />
      <Marketplaces />
    </PageShell>
  );
}
