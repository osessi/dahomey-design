/**
 * 0nlyType demo kit, from 0nlyType (https://thedirectors.agency/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

/** One cell of a states row: a small label over the item, pinned in that state. */
export function State({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid justify-items-start gap-2">
      <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}
