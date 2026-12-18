"use client";

/**
 * Annals demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Annals, type AnnalsHandle } from "@/registry/dahomey/crucible/annals";

export default function AnnalsDemo() {
  const ref = React.useRef<AnnalsHandle>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="relative isolate flex h-[600px] w-full flex-col overflow-hidden rounded-xl bg-surface-1">
      <div ref={scrollerRef} className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Annals
          ref={ref}
          scroller={scrollerRef}
          onSubscribe={() => new Promise<void>((resolve) => window.setTimeout(resolve, 900))}
        />
      </div>
      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-foreground/[0.06] bg-surface-1 px-4 py-2.5 text-xs text-foreground/45">
        <span>Filter by change type.</span>
        <button
          type="button"
          onClick={() => {
            scrollerRef.current?.scrollTo({ top: 0 });
            ref.current?.replay();
          }}
          className="rounded underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
        >
          Replay intro
        </button>
      </div>
    </div>
  );
}
