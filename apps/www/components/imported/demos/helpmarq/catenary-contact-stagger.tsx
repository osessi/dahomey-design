"use client";

/**
 * Catenary Contact Stagger demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CatenaryContactStagger } from "@/registry/dahomey/helpmarq/catenary-contact-stagger";

export default function CatenaryContactStaggerDemo() {
  const [degraded, setDegraded] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / catenary-contact-stagger
      </p>

      <div className="w-full max-w-sm rounded-xl border border-border bg-surface-1 px-6 py-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            sync status
          </span>
          <button
            type="button"
            onClick={() => setDegraded((d) => !d)}
            className="rounded-sm border border-border px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            {degraded ? "degraded" : "nominal"}
          </button>
        </div>

        <div style={{ height: 72 }}>
          <CatenaryContactStagger
            connectionQuality={degraded ? 0.45 : 1}
            label={degraded ? "Connection sync status, degraded" : "Connection sync status, nominal"}
          />
        </div>
      </div>

      <p className="max-w-xs text-center font-mono text-[10px] text-muted-foreground">
        the strip tracks the wire&apos;s stagger every span; a rare arc
        punctuates only the span where contact genuinely breaks
      </p>
    </div>
  );
}
