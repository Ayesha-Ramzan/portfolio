import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
import PageShell, { PageHead } from "@/components/PageShell";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Terms of Service", description: "The terms for using this site and working together." };

export default function TermsPage() {
  return (
    <PageShell>
      <PageHead label="Legal" title="Terms of" accent="service." deck="Plain terms for using this site and for starting a project together." />
      <Legal updated="9 December 2026">
        <section>
          <h2>Using this site</h2>
          <p>
            This site presents the work of {profile.name}. You may browse it, share links to it and quote small parts with credit. The design, text, illustrations and project screenshots belong to {profile.name} or to the clients and projects shown, and may not be copied as a whole or passed off as your own.
          </p>
        </section>
        <section>
          <h2>Projects and links</h2>
          <p>
            Project descriptions are accurate to the best of my knowledge when written. Live demos and repositories are provided as they are and may change or go offline. Open-source code is covered by the licence in its own repository.
          </p>
        </section>
        <section>
          <h2>The assistant</h2>
          <p>Aira answers from the information on this site and can make mistakes. Nothing it says is a quote, a contract or a promise; confirm anything important by email.</p>
        </section>
        <section>
          <h2>Working together</h2>
          <ul>
            <li>Every project starts with a written scope, price and timeline agreed by email before any work begins.</li>
            <li>Payment terms, milestones and ownership of the finished work are set out in that agreement.</li>
            <li>Client information and code are kept confidential and are not shown publicly without permission.</li>
          </ul>
        </section>
        <section>
          <h2>Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
        </section>
      </Legal>
    </PageShell>
  );
}
