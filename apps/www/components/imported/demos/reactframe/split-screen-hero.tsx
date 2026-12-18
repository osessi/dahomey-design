"use client";

/**
 * Split Screen Hero demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SplitScreenHero } from "@/registry/dahomey/reactframe/split-screen-hero/split-screen-hero";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 921 }}>
      <SplitScreenHero />
    </div>
  );
}
