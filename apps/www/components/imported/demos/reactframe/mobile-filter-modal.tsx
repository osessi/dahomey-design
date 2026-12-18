"use client";

/**
 * Mobile Filter Modal demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MobileFilterModal } from "@/registry/dahomey/reactframe/mobile-filter-modal/mobile-filter-modal";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <MobileFilterModal />
    </div>
  );
}
