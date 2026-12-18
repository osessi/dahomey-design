"use client";

/**
 * Winnow demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Winnow } from "@/registry/dahomey/crucible/winnow";

const LABEL = "text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground";

export default function WinnowDemo() {
  const [last, setLast] = React.useState<string | null>(null);

  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-8 px-6">
        <div className="flex w-full flex-col gap-2">
          <label htmlFor="winnow-search" className={LABEL}>
            Search
          </label>
          <Winnow
            id="winnow-search"
            name="q"
            aria-label="Search"
            onSubmit={(value) => setLast(value)}
          />
        </div>

        <p className="text-sm text-muted-foreground">
          Type and press Enter — the text scatters into sand and the field clears.
        </p>

        <span className="h-5 text-xs text-muted-foreground">
          {last !== null ? (
            <>
              Submitted: <span className="text-foreground/80">“{last}”</span>
            </>
          ) : (
            "Awaiting a search…"
          )}
        </span>
      </div>
    </div>
  );
}
