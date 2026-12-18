"use client";

/**
 * Holo Badge demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { demoImages } from "./_demo-kit";
import { HoloBadge } from "@/registry/dahomey/glint/holo-badge";

const [portrait] = demoImages(1, 640, 900);

export default function Demo(p: Record<string, unknown>) {
  return <HoloBadge avatarUrl={portrait} {...p} />;
}
