"use client";

/**
 * Frequently Bought Together demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrequentlyBoughtTogether } from "@/registry/dahomey/reactframe/frequently-bought-together/frequently-bought-together";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <FrequentlyBoughtTogether />
    </div>
  );
}
