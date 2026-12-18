"use client";

/**
 * Portfolio Grid Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PortfolioGridBlock } from "@/registry/dahomey/reactframe/portfolio-grid-block/portfolio-grid-block";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 921 }}>
      <PortfolioGridBlock />
    </div>
  );
}
