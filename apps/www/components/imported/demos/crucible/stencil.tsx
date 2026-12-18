"use client";

/**
 * Stencil demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import {
  Stencil,
  type StencilHandle,
} from "@/registry/dahomey/crucible/stencil";

export default function StencilDemo() {
  const ref = React.useRef<StencilHandle>(null);
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-4 px-6 py-8">
        <Stencil
          ref={ref}
          text="FRESH PAINT"
          as="h2"
          className="h-60 min-h-0 w-full"
        />
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted-foreground">Drag to add paint.</p>
          <button
            type="button"
            onClick={() => ref.current?.replay()}
            className="rounded-full border border-foreground/10 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:outline-none"
          >
            Replay
          </button>
        </div>
      </div>
    </div>
  );
}
