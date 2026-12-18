"use client";

/**
 * Bitmask Veil demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { BitmaskVeil } from "@/registry/dahomey/glint/bitmask-veil";

const [photo] = demoImages(1, 1600, 1000);

export default function Demo(p: Record<string, unknown>) {
  return (
    <>
      <BitmaskVeil {...p} className="absolute inset-0">
        <div className="absolute inset-0 bg-muted bg-cover bg-center" style={{ backgroundImage: `url(${photo})` }} />
        <div className="absolute inset-0 grid place-items-center bg-foreground/30">
          <p className="text-5xl font-semibold tracking-tight text-background sm:text-7xl">Hidden in plain sight</p>
        </div>
      </BitmaskVeil>
      <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-foreground/70 px-4 py-1.5 font-mono text-xs text-background">
        Move to dissolve the veil
      </p>
    </>
  );
}
