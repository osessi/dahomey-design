"use client";

/**
 * Container Box Drawing demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RuleFrame } from "@/registry/dahomey/helpmarq/container-box-drawing";

export default function RuleFrameDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / container-box-drawing
      </p>
      <RuleFrame title="SESSION" className="w-full max-w-md">
        <div className="flex flex-col gap-3 p-2">
          <p className="text-sm text-foreground">
            Hover or focus this panel, the border upgrades to a double rule,
            sweeping from the top-left corner around the perimeter.
          </p>
          <button
            type="button"
            className="self-start rounded-sm border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground transition-colors duration-150 hover:border-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            focus me
          </button>
        </div>
      </RuleFrame>
    </div>
  );
}
