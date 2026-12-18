"use client";

/**
 * Badge Strap demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { BadgeStrap } from "@/registry/dahomey/glint/badge-strap";

const [photo] = demoImages(1, 300, 300);

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="absolute inset-0">
      <BadgeStrap image={photo} {...p} />
    </div>
  );
}
