"use client";

/**
 * Toggle Vault demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ToggleVault } from "@/registry/dahomey/glint/toggle-vault";

export default function Demo(p: Record<string, unknown>) {
  return <ToggleVault key={String(p.defaultLocked)} {...p} />;
}
