"use client";

/**
 * Year range demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { RangeSelect } from "@/registry/dahomey/filtersui/filters/range-select";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Car = { name: string; year: number };

const CARS: Car[] = [
  { name: "Kora Récif", year: 2017 },
  { name: "Brava Évasion", year: 2018 },
  { name: "Savane Dune", year: 2019 },
  { name: "Ondine Falaise", year: 2019 },
  { name: "Tamari Brousse", year: 2020 },
  { name: "Sahel Mesa", year: 2021 },
  { name: "Savane Lagon", year: 2021 },
  { name: "Nalu Sprint", year: 2022 },
  { name: "Voltis Arc Y", year: 2023 },
  { name: "Kora Colline", year: 2024 },
  { name: "Nalu E6", year: 2025 },
  { name: "Brava Atlas", year: 2026 },
];

const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

// One bar per year, in the order of YEARS.
const buckets = YEARS.map((year) => CARS.filter((car) => car.year === year).length);

type YearRange = [number | null, number | null];

function summaryOf([from, to]: YearRange) {
  if (from !== null && from === to) return String(from);
  if (from !== null && to !== null) return `${from} to ${to}`;
  if (from !== null) return `${from} or newer`;
  if (to !== null) return `${to} or older`;
  return null;
}

export default function YearExample() {
  const [years, setYears] = useState<YearRange>([2020, 2024]);
  const [from, to] = years;
  const results = CARS.filter((car) => (from === null || car.year >= from) && (to === null || car.year <= to));

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Year"
        summary={summaryOf(years)}
        onClear={() => setYears([null, null])}
        defaultOpen
      >
        <RangeSelect
          options={YEARS}
          value={years}
          onChange={setYears}
          buckets={buckets}
          pickerOrder="descending"
          labels={{ low: "From year", high: "To year" }}
          countLabel={(n) => (n === 1 ? "1 car" : `${n} cars`)}
        />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
