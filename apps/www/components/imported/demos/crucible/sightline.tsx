"use client";

/**
 * Sightline demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Sightline } from "@/registry/dahomey/crucible/sightline";

export default function SightlineDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollRef}
      className="relative isolate h-[520px] w-full overflow-y-auto overflow-x-hidden rounded-xl bg-surface-1 [scrollbar-width:thin]"
    >
      <div className="flex h-[200px] flex-col items-center justify-end gap-1 pb-10 text-center">
        <p className="text-sm font-medium text-foreground/70">Scroll down ↓</p>
        <p className="text-xs text-foreground/35">The card opens up to fill the frame.</p>
      </div>

      <Sightline
        scroller={scrollRef}
        src="/demo-media/photos/ganvie-lac.webp"
        alt="Maisons sur pilotis au bord du lac Nokoué, à Ganvié"
        caption={
          <>
            <span className="block text-[11px] font-medium tracking-[0.2em] text-foreground/50 uppercase">
              Keep scrolling
            </span>
            <span className="block">The aperture widens until it is the whole view.</span>
          </>
        }
      />

      <div className="flex h-[260px] items-center justify-center px-6 text-center">
        <p className="max-w-xs text-sm text-foreground/45">
          Scroll back up to close the aperture again.
        </p>
      </div>
    </div>
  );
}
