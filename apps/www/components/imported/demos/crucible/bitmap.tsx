"use client";

/**
 * Bitmap demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Bitmap } from "@/registry/dahomey/crucible/bitmap";

export default function BitmapDemo() {
  // Drive the determinate bar so the cell-by-cell fill reads at a glance.
  const [value, setValue] = React.useState(0);
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setValue((v) => (v >= 100 ? 0 : v + 4));
    }, 320);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full flex-col items-center justify-center gap-10 overflow-hidden rounded-xl bg-surface-1 p-8">

      <p className="relative z-10 max-w-md text-center text-sm text-muted-foreground">
        A chunky 8-bit pixel loader — the bar fills cell-by-cell toward a value,
        or a lit band marches while you wait.
      </p>

      <div className="relative z-10 flex flex-wrap items-end justify-center gap-x-16 gap-y-10">
        <div className="flex flex-col items-center gap-4">
          <Bitmap variant="bar" value={value} label="Downloading" />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Determinate
          </span>
        </div>

        <div className="flex flex-col items-center gap-4">
          <Bitmap variant="bar" label="Loading" />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Indeterminate
          </span>
        </div>

        <div className="flex flex-col items-center gap-4">
          <Bitmap variant="spinner" size={11} label="Loading" />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Spinner
          </span>
        </div>
      </div>

      <div className="relative z-10">
        <Bitmap variant="bar" cells={28} rows={2} size={9} showLabel label="Loading" />
      </div>
    </div>
  );
}
