import type { Metadata } from "next";
import CertificateGallery from "@/components/CertificateGallery";
import PageShell, { PageHead } from "@/components/PageShell";
import { certificates } from "@/data/profile";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Ayesha Ramzan's certificates in agentic AI, machine learning, Python, data analytics and software development.",
};

export default function CertificatesPage() {
  const issuers = new Set(certificates.map((c) => c.platform)).size;
  return (
    <PageShell>
      <PageHead
        label="Credentials"
        title="Proof,"
        accent="on paper."
        deck="Every certificate as issued: agentic AI, machine learning, Python, data and software development. Open one to see it full size with its credential ID."
        aside={
          <div className="flex gap-8">
            {[
              [certificates.length, "Certificates"],
              [issuers, "Platforms"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-4xl font-bold tabular-nums">{String(n).padStart(2, "0")}</p>
                <p className="eyebrow mt-1 !text-[0.58rem]">{l}</p>
              </div>
            ))}
          </div>
        }
      />
      <CertificateGallery />
    </PageShell>
  );
}
