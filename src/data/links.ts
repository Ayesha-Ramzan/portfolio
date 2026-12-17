// Every outside profile in one place. A link with an empty `url` is a slot still to fill:
// it stays hidden in the footer and shows as "Soon" in the marketplace section.
import { profile } from "./profile";

export type ProfileLink = { brand: string; label: string; url: string; note?: string };
export type LinkGroup = { title: string; note: string; links: ProfileLink[] };

export const profileGroups: LinkGroup[] = [
  {
    title: "Professional",
    note: "Work history, code and credentials.",
    links: [
      { brand: "linkedin", label: "LinkedIn", url: profile.socials.linkedin },
      { brand: "github", label: "GitHub", url: profile.socials.github },
      { brand: "huggingface", label: "Hugging Face", url: "" },
      { brand: "kaggle", label: "Kaggle", url: profile.socials.kaggle },
      { brand: "peerlist", label: "Peerlist", url: profile.socials.peerlist },
    ],
  },
  {
    title: "Portfolio",
    note: "Design work and all links in one place.",
    links: [
      { brand: "behance", label: "Behance", url: profile.socials.behance },
      { brand: "aboutdotme", label: "about.me", url: profile.socials.aboutme },
      { brand: "linktree", label: "Linktree", url: profile.socials.linktree },
    ],
  },
  {
    title: "Coding",
    note: "Problem solving and practice.",
    links: [
      { brand: "leetcode", label: "LeetCode", url: profile.socials.leetcode },
      { brand: "hackerrank", label: "HackerRank", url: profile.socials.hackerrank },
      { brand: "stackoverflow", label: "Stack Overflow", url: "" },
    ],
  },
  {
    title: "Writing",
    note: "Build notes and tutorials.",
    links: [
      { brand: "medium", label: "Medium", url: "" },
      { brand: "devdotto", label: "dev.to", url: "" },
      { brand: "hashnode", label: "Hashnode", url: "" },
    ],
  },
  {
    title: "Social",
    note: "Build logs, clips and threads.",
    links: [
      { brand: "x", label: "X", url: profile.socials.x },
      { brand: "instagram", label: "Instagram", url: profile.socials.instagram },
      { brand: "facebook", label: "Facebook", url: profile.socials.facebook },
      { brand: "discord", label: "Discord", url: profile.socials.discord },
      { brand: "reddit", label: "Reddit", url: profile.socials.reddit },
      { brand: "bluesky", label: "Bluesky", url: profile.socials.bluesky },
      { brand: "pinterest", label: "Pinterest", url: profile.socials.pinterest },
      { brand: "youtube", label: "YouTube", url: "" },
      { brand: "tiktok", label: "TikTok", url: "" },
      { brand: "threads", label: "Threads", url: "" },
    ],
  },
];

/** Freelance marketplaces: same person, same standard, for clients who prefer to order there. */
export const marketplaces: ProfileLink[] = [
  { brand: "fiverr", label: "Fiverr", note: "Packaged gigs", url: "" },
  { brand: "upwork", label: "Upwork", note: "Hourly & fixed", url: "https://www.upwork.com/freelancers/~01fa87ae84633a9912" },
  { brand: "freelancer", label: "Freelancer", note: "Projects & contests", url: "https://www.freelancer.com/u/ayshramzan" },
  { brand: "toptal", label: "Toptal", note: "Vetted talent", url: "" },
  { brand: "producthunt", label: "Product Hunt", note: "Launched products", url: "https://www.producthunt.com/@ayesha_ramzan" },
  { brand: "contra", label: "Contra", note: "Commission-free projects", url: "https://contra.com/ayesha_ramzan_jxile0cq" },
  { brand: "wellfound", label: "Wellfound", note: "Startup roles", url: "https://wellfound.com/u/ayesha-ramzan-6" },
];

export const live = (l: ProfileLink[]) => l.filter((x) => x.url);
