"use client";

/**
 * Parley demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Parley, type ParleyHandle } from "@/registry/dahomey/crucible/parley";

/** Simulated backend: ~1.1s round trip; any email at fail.test is rejected so the error state is reachable. */
function send(values: Record<string, string>): Promise<void> {
  return new Promise((resolve, reject) =>
    window.setTimeout(() => {
      if (values.email?.toLowerCase().endsWith("@fail.test")) {
        reject(new Error("Our inbox didn't answer. Your message is still here — try again."));
      } else {
        resolve();
      }
    }, 1100)
  );
}

export default function ParleyDemo() {
  const ref = React.useRef<ParleyHandle>(null);

  return (
    <div className="relative isolate h-[640px] w-full overflow-y-auto overscroll-contain rounded-xl bg-surface-1">
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-4 @container sm:px-8">
        <p className="rounded-full border border-foreground/10 bg-foreground/[0.03] px-3 py-1 text-xs text-foreground/55">
          Pick a topic — the form adapts.
        </p>
        <div className="flex gap-4 text-xs">
          <button
            type="button"
            onClick={() => ref.current?.replay()}
            className="rounded text-foreground/40 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={() => ref.current?.reset()}
            className="rounded text-foreground/40 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
          >
            Reset
          </button>
        </div>
      </div>
      <Parley ref={ref} className="relative z-10" onSubmit={send} />
    </div>
  );
}
