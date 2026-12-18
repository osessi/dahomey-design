"use client";

/**
 * Cipher Reveal demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CipherReveal } from "@/registry/dahomey/glint/cipher-reveal";

export default function Demo(p: Record<string, unknown>) {
  return <CipherReveal text="" {...p} className="font-mono text-3xl text-brand-3/40 sm:text-4xl" />;
}
