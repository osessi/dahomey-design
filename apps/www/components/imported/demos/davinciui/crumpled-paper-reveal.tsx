"use client";

/**
 * Photo froissée qui se déplie demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CrumpledPaperReveal } from "@/registry/dahomey/davinciui/crumpled-paper-reveal";

// DavinciUI's preview, with a Dahomey photo.
export default function Preview() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden bg-surface-1 p-6">
      <div className="w-full max-w-[300px]">
        <CrumpledPaperReveal
          image={{ src: "/demo-media/photos/ganvie-pirogue.webp", alt: "Pirogue sur le lac Nokoué, à Ganvié" }}
          alt="Pirogue sur le lac Nokoué, à Ganvié"
          trigger="hover"
          aspect="4:5"
          shape="Tight Wad"
          duration={1}
          shadow={0}
        />
      </div>
    </div>
  );
}
