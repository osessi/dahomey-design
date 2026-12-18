"use client";

/**
 * Filter panel demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FilterPanel } from "@/registry/dahomey/filtersui/blocks/filter-panel";
import { EMPTY_CAR_FILTERS } from "@/registry/dahomey/filtersui/demo/cars-facets";

// The panel keeps its own filters and counts; onShow gets the cars that match.
// Give it a height or a max height, as a sidebar would, and the rows scroll between the head and Show.
export default function FilterPanelExample() {
  return (
    <FilterPanel
      className="mx-auto h-[600px] max-w-[400px]"
      defaultFilters={{ ...EMPTY_CAR_FILTERS, priceMax: 45000, makes: [{ make: "Savane", models: ["Dune"] }] }}
      defaultOpen={["make"]}
      onShow={(cars) => console.log(`Show ${cars.length} cars`)}
    />
  );
}
