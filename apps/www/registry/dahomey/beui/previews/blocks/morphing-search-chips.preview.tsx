"use client";

/**
 * Morphing Search Chip Search, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MorphingSearchChips } from "../../motion/morphing-search-chips";

const tiles = [
  "bg-destructive/28",
  "bg-primary/28",
  "bg-brand-3/28",
  "bg-primary/16",
  "bg-brand-2/28",
  "bg-brand-3/16",
];

export function MorphingSearchChipsPreview() {
  return (
    <div className="relative flex h-[440px] w-full max-w-2xl flex-col justify-end overflow-hidden rounded-xl bg-muted/40 p-4">
      <div aria-hidden="true" className="absolute inset-4 grid grid-cols-3 gap-3 opacity-80">
        {tiles.map((tile) => (
          <div key={tile} className={`rounded-xl ${tile}`} />
        ))}
      </div>
      <MorphingSearchChips
        className="mx-auto"
        placeholder="Search inspiration"
        label="Search inspiration"
        defaultChips={["onboarding"]}
        defaultRecents={["dashboards", "empty states", "pricing pages"]}
        storageKey="beui:morphing-search-chips:recents"
        maxChips={4}
        suggestions={[
          "dashboards",
          "data tables",
          "dark mode",
          "empty states",
          "onboarding",
          "pricing pages",
          "settings",
          "sign in",
        ]}
      />
    </div>
  );
}
