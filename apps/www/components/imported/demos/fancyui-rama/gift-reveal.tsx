"use client";

/**
 * Paquet cadeau qui s'ouvre sur un contenu demo, from Fancy UI (https://fancy-ui.rama.app).
 * Copyright (c) 2025 RamaHerbin. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GiftReveal } from "@/registry/dahomey/fancyui-rama/gift-reveal/GiftReveal";

export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <GiftReveal label="Ouvrir le cadeau">
        <div className="w-52 rounded-xl bg-surface-2 p-4 text-center text-foreground">
          <p className="text-sm font-semibold">Merci</p>
          <p className="mt-1 text-xs text-muted-foreground">D'avoir été là toute cette année.</p>
        </div>
      </GiftReveal>
    </div>
  );
}
