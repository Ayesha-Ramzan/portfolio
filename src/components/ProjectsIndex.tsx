"use client";

import { useState } from "react";
import { projectsInOrder, type ProjectCategory } from "@/data/profile";
import { sfx } from "@/lib/prefs";
import ProjectList from "./ProjectList";

const cats: ("All" | ProjectCategory)[] = ["All", "AI & Agents", "Web Apps", "Developer Tools", "Client Work"];

/** All projects, filterable by kind of work. */
export default function ProjectsIndex() {
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const list = projectsInOrder.filter((p) => cat === "All" || p.category === cat);
  return (
    <div className="mx-auto max-w-[90rem] px-5 pb-24 sm:px-8">
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {cats.map((c) => {
          const n = c === "All" ? projectsInOrder.length : projectsInOrder.filter((p) => p.category === c).length;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => {
                setCat(c);
                sfx("click");
              }}
              className={`chip !px-4 !py-2 transition ${cat === c ? "pill-on" : "hover:text-ink"}`}
            >
              {c} <span className="opacity-60">{String(n).padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>
      <ProjectList list={list} />
    </div>
  );
}
