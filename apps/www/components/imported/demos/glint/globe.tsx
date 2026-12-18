"use client";

/**
 * Globe demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Globe } from "@/registry/dahomey/glint/globe";

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="flex w-full flex-col items-center px-4 py-4">
      <Globe className="max-w-[460px]" {...p} />
      <p className="-mt-2 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">10 regions</span> · drag to spin
      </p>
    </div>
  );
}
