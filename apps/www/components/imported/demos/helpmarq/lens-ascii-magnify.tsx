"use client";

/**
 * Lens ASCII Magnify demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { AsciiMagnifyLens } from "@/registry/dahomey/helpmarq/lens-ascii-magnify";

export default function AsciiMagnifyLensDemo() {
  const [key, setKey] = useState(0);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / lens-ascii-magnify
      </p>

      <AsciiMagnifyLens
        key={key}
        text="MOVE THE LENS ACROSS THIS TYPE"
        className="max-w-2xl text-center text-2xl font-semibold tracking-[0.06em] sm:text-3xl"
      />

      <button
        onClick={() => setKey((k) => k + 1)}
        className="rounded-sm border border-border px-4 py-2 font-mono text-xs text-muted-foreground transition-colors duration-150 hover:border-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        reset lens
      </button>
    </div>
  );
}
