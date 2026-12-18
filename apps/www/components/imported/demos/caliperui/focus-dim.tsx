"use client";

/**
 * Focus dim demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { FocusDim } from "@/registry/dahomey/caliperui/focus-dim"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

export function FocusDimDemo() {
  const people = ["Mariam Ouédraogo", "Didier Padonou", "Sabine Lègba", "Thierry Okoumassou", "Adjoa Moussa", "Léon Pkadé"];
  return (
    <Panel title="Team" context="Hover a name, or Tab through them.">
      <FocusDim as="ul" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {people.map((name) => (
          <li key={name}>
            <a href="#team" onClick={(event) => event.preventDefault()} className="block rounded-(--cl-radius-control) border border-border bg-(--cl-surface) px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {name}
            </a>
          </li>
        ))}
      </FocusDim>
    </Panel>
  );
}

export default FocusDimDemo;
