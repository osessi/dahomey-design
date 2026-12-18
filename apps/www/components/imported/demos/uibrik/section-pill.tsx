"use client";

/**
 * Section Pill demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react";
import { SectionPill } from "@/registry/dahomey/uibrik/section-pill/section-pill";

const sections = [
  { id: "sp-intro", title: "Introduction" },
  { id: "sp-setup", title: "Setup" },
  { id: "sp-usage", title: "Usage" },
  { id: "sp-theming", title: "Theming" },
  { id: "sp-faq", title: "FAQ" },
];

// The page's usage example, over a scrolling article of its own.
export default function Preview() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div className="relative h-80 w-full max-w-md">
      <div ref={scroller} className="h-full overflow-y-auto rounded-xl bg-surface-1 px-5 pb-24">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="py-6">
            <h3 className="text-sm font-medium text-foreground">{s.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Scroll: the pill names the section you are in, and opens a list of all of them.</p>
            <div className="mt-3 h-28 rounded-lg bg-surface-2" />
          </section>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <div className="pointer-events-auto w-full max-w-72">
          <SectionPill sections={sections} container={scroller} side="bottom" panelWidth={240} maxRows={5} offset={24} label="Sections" />
        </div>
      </div>
    </div>
  );
}
