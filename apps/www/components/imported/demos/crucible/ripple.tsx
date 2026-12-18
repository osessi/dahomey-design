"use client";

/**
 * Ripple demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Ripple } from "@/registry/dahomey/crucible/ripple";

const LABEL = "text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground";

export default function RippleDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex flex-col items-center gap-10">
        <div className="flex flex-wrap items-end justify-center gap-8">
          <div className="flex flex-col items-center gap-3">
            <Ripple>Click anywhere</Ripple>
            <span className={LABEL}>Default</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Ripple color="color-mix(in srgb, var(--brand-3) 90%, transparent)" size="lg" intensity={0.45}>
              Submit
            </Ripple>
            <span className={LABEL}>Accent · large</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Ripple size="sm">Small</Ripple>
            <span className={LABEL}>Small</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Ripple disabled>Disabled</Ripple>
            <span className={LABEL}>Disabled</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Click anywhere on a button — the ink blooms from your exact point of contact. Tab and press
          Enter to ripple from center.
        </p>
      </div>
    </div>
  );
}
