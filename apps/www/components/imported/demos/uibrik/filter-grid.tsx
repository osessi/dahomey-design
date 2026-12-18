"use client";

/**
 * Filter Grid demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FilterGrid } from "@/registry/dahomey/uibrik/filter-grid/filter-grid";

const tabs = [
  { id: "popular", label: "Popular" },
  { id: "new", label: "New" },
  // …1 more
];

export default function Preview() {
  return (
    <>
    <FilterGrid
      counts
      duration={0.55}
      bounce={0.12}
      stagger={35}
      minColumnWidth={200}
      gap={10}
      radius={16}
      tabs={tabs}
      label="Filter"
      onSelect={(item) => {}}
    />
    </>
  );
}
