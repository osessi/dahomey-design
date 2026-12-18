"use client";

/**
 * Roller Break Reduce demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { RollerBreakReduce } from "@/registry/dahomey/helpmarq/roller-break-reduce";

export default function RollerBreakReduceDemo() {
  const [activeStage, setActiveStage] = useState<number | undefined>(undefined);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / roller-break-reduce
        </p>
        <h1 className="text-lg font-semibold text-foreground">
          Ingesting build-cache-v2.tar
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          A stream of chunks narrows in size at each of four break stages, the
          way a mill's corrugated roll pairs shear grain down through
          successive passes rather than crushing it in one.
        </p>
        <div className="mt-5 overflow-hidden rounded-md border border-border bg-surface-1">
          <RollerBreakReduce activeStage={activeStage} className="h-72 w-full" />
          <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-3">
            <span className="font-mono text-[11px] text-muted-foreground">
              optional activeStage highlight, luminance only
            </span>
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveStage((cur) => (cur === i ? undefined : i))}
                  aria-pressed={activeStage === i}
                  className="rounded-sm border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors duration-200 hover:border-foreground/20 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-foreground/30 aria-pressed:text-foreground"
                >
                  B{i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
