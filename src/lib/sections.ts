import { certificates, education, testimonials } from "@/data/profile";

/** Page sections in order. Sections without data are left out, and numbering follows what is shown. */
const all = [
  { id: "about", label: "About", hint: "Curious who's behind this?" },
  { id: "education", label: "Education", hint: "Ask about her studies", show: education.length > 0 },
  { id: "certificates", label: "Certificates", hint: "Ask about a certificate", show: certificates.length > 0 },
  { id: "skills", label: "Skills", hint: "Ask what she builds with" },
  { id: "projects", label: "Projects", hint: "Ask how a project works" },
  { id: "experience", label: "Experience", hint: "Ask about her work at GTOS" },
  { id: "services", label: "Services", hint: "Need a plan or a quote?" },
  { id: "testimonials", label: "Testimonials", hint: "Ask what clients said", show: testimonials.length > 0 },
  { id: "contact", label: "Contact", hint: "Let's talk about your idea" },
];

/** Every section also has its own page with the full detail, at /<id>. */
export const sections = all.filter((s) => s.show !== false).map((s, i) => ({ ...s, href: `/${s.id}`, index: String(i + 1).padStart(2, "0") }));

export function sec(id: string) {
  return sections.find((s) => s.id === id) ?? { id, label: id, hint: "", href: `/${id}`, index: "00" };
}
