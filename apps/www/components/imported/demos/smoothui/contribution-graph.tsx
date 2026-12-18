"use client";

/**
 * Contribution Graph demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  type ContributionData,
  ContributionGraph,
} from "@/registry/dahomey/smoothui/contribution-graph";

const YEAR = 2025;
const data: ContributionData[] = Array.from({ length: 365 }, (_, index) => {
  const count = index % 7 < 2 ? 0 : (index * 13 + Math.floor(index / 7)) % 16;
  return {
    count,
    date: new Date(Date.UTC(YEAR, 0, index + 1)).toISOString().slice(0, 10),
    level: count === 0 ? 0 : Math.min(4, Math.ceil(count / 4)),
  };
});

export function ContributionGraphDemo() {
  return (
    <ContributionGraph
      className="w-full"
      data={data}
      showLegend
      showTooltips
      year={YEAR}
    />
  );
}

export default ContributionGraphDemo;
