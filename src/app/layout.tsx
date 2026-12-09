import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Outfit } from "next/font/google";
import "./globals.css";

const body = Manrope({ variable: "--font-body", subsets: ["latin"] });
const display = Outfit({ variable: "--font-display", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

const title = "Ayesha Ramzan · AI Engineer & Full-Stack Developer";
const description =
  "Ayesha Ramzan builds AI agents, WhatsApp automations, voice assistants and full-stack web apps. Lahore, Pakistan · working remotely.";

export const metadata: Metadata = {
  // the live address, for absolute links in social previews (set NEXT_PUBLIC_SITE_URL when the domain changes)
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ayesha-ramzan.vercel.app"),
  title: { default: title, template: "%s · Ayesha Ramzan" },
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image", title, description, creator: "@ayesha5044" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#1d242c" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

// Set the theme before first paint: the visitor's saved choice, otherwise the system setting.
const themeInit = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${body.variable} ${display.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
