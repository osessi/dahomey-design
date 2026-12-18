"use client";

/**
 * Guild demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Guild, type GuildHandle } from "@/registry/dahomey/crucible/guild";

export default function GuildDemo() {
  const ref = React.useRef<GuildHandle>(null);

  return (
    <div className="relative isolate flex h-[640px] w-full flex-col overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-foreground/[0.06] px-4 py-2.5 text-xs text-foreground/45">
        <span>Filter by team — hover a person.</span>
        <button
          type="button"
          onClick={() => ref.current?.replay()}
          className="rounded underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60"
        >
          Replay
        </button>
      </div>
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Guild ref={ref} />
      </div>
    </div>
  );
}
