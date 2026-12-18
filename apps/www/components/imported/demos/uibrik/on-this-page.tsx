"use client";

/**
 * On This Page demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useRef } from "react";
import { OnThisPage } from "@/registry/dahomey/uibrik/on-this-page/on-this-page";

const sections = [
  { id: "otp-overview", title: "Overview" },
  { id: "otp-install", title: "Installation", children: [{ id: "otp-requirements", title: "Requirements" }, { id: "otp-manual-setup", title: "Manual setup" }] },
  { id: "otp-usage", title: "Usage", children: [{ id: "otp-props", title: "Props" }, { id: "otp-examples", title: "Examples" }] },
  { id: "otp-faq", title: "FAQ" },
];

// The page's usage example, following a scrolling article of its own.
export default function Preview() {
  const scroller = useRef<HTMLDivElement>(null);
  const flat = sections.flatMap((s) => [s, ...(s.children ?? [])]);
  return (
    <div className="flex h-80 w-full max-w-2xl gap-6">
      <div ref={scroller} className="flex-1 overflow-y-auto rounded-xl bg-surface-1 px-5">
        {flat.map((s) => (
          <section key={s.id} id={s.id} className="py-6">
            <h3 className="text-sm font-medium text-foreground">{s.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Scroll this column: the outline beside it follows the section you are reading, and bends into the subsections.</p>
            <div className="mt-3 h-24 rounded-lg bg-surface-2" />
          </section>
        ))}
      </div>
      <OnThisPage sections={sections} container={scroller} label="On this page" offset={24} className="w-48 shrink-0" />
    </div>
  );
}
