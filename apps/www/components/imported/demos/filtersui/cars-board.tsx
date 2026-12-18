"use client";

/**
 * The full set demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CarsBoard } from "@/registry/dahomey/filtersui/blocks/cars-board";

// The board keeps its own filters and counts; onShow gets the cars that match.
// Its head is light text, so on a light page give it a dark surface like this one.
export default function FullSetExample() {
  return (
    <div className="rounded-[12px] bg-[var(--background)] p-4 sm:p-8">
      <CarsBoard className="mx-auto max-w-[929px]" onShow={(cars) => console.log(`Show ${cars.length} cars`)} />
    </div>
  );
}
