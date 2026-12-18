"use client";

/**
 * Quench demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Quench } from "@/registry/dahomey/crucible/quench";

const LABEL = "text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground";

export default function QuenchDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex flex-col items-center gap-10">
        <div className="flex flex-wrap items-end justify-center gap-10">
          <div className="flex flex-col items-center gap-3">
            <Quench>Click me</Quench>
            <span className={LABEL}>Default</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Quench color="var(--brand-3)" duration={0.9}>
              Submit
            </Quench>
            <span className={LABEL}>Custom colors · slow</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Quench disabled>Disabled</Quench>
            <span className={LABEL}>Disabled</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Hover to prime, then click anywhere on a button — Tab and Enter work too.
        </p>
      </div>
    </div>
  );
}
