import type { Metadata } from "next";
import { Legal } from "@/components/Legal";
import PageShell, { PageHead } from "@/components/PageShell";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Privacy Policy", description: "What this site collects, and what it does not." };

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHead label="Legal" title="Privacy" accent="policy." deck="Short version: this site keeps almost nothing about you, and never sells anything." />
      <Legal updated="9 December 2026">
        <section>
          <h2>Who runs this site</h2>
          <p>
            This is the personal portfolio of {profile.name}, {profile.location}. For any privacy question, email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
        </section>
        <section>
          <h2>What is stored in your browser</h2>
          <ul>
            <li>Your light / dark theme choice, saved in local storage so the site remembers it. Nothing else is saved, and there are no tracking or advertising cookies.</li>
            <li>The site uses no analytics, no ad networks and no third-party trackers.</li>
          </ul>
        </section>
        <section>
          <h2>The contact form</h2>
          <p>
            The form does not send anything to a server. Pressing send opens your own email app with the message filled in; it only reaches {profile.firstName} if you send that email. Emails are read personally and used only to reply.
          </p>
        </section>
        <section>
          <h2>The assistant (Aira)</h2>
          <p>
            Messages you type to Aira are sent through this site&apos;s server to Google&apos;s Gemini API to write a reply, and are not stored by this site. Google processes them under its own terms. Please don&apos;t share passwords, payment details or other sensitive information in the chat.
          </p>
        </section>
        <section>
          <h2>Hosting and links</h2>
          <p>
            Like any website, the hosting provider may keep short-lived technical logs (such as IP address and browser type) to run and protect the service. Links to other sites (GitHub, LinkedIn, live projects and so on) follow those sites&apos; own privacy policies.
          </p>
        </section>
        <section>
          <h2>Your rights</h2>
          <p>You can ask what information is held about you, or ask for it to be deleted, by emailing {profile.email}. Clearing your browser storage removes the saved theme.</p>
        </section>
      </Legal>
    </PageShell>
  );
}
