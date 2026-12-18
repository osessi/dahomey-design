"use client";

/**
 * Upper limit demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { UpperLimit } from "@/registry/dahomey/filtersui/filters/upper-limit";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Car = { name: string; km: number };

const CARS: Car[] = [
  { name: "Nalu E6", km: 4200 },
  { name: "Kora Colline", km: 12800 },
  { name: "Voltis Arc Y", km: 23500 },
  { name: "Nalu Sprint", km: 31900 },
  { name: "Sahel Mesa", km: 44100 },
  { name: "Savane Lagon", km: 52600 },
  { name: "Savane Dune", km: 58200 },
  { name: "Tamari Brousse", km: 67400 },
  { name: "Ondine Falaise", km: 81300 },
  { name: "Brava Évasion", km: 96700 },
  { name: "Kora Récif", km: 118400 },
  { name: "Brava Atlas", km: 164000 },
];

const MAX = 150000;
const STEP = 5000;
const BARS = 15;

const whole = new Intl.NumberFormat("en-US");
const km = (value: number) => `${whole.format(value)} km`;

// How many cars fall in each bar; one past MAX counts in the last.
const buckets = Array.from({ length: BARS }, () => 0);
for (const car of CARS) {
  buckets[Math.min(BARS - 1, Math.floor((car.km / MAX) * BARS))] += 1;
}

export default function KilometresExample() {
  const [limit, setLimit] = useState<number | null>(60000);
  const results = CARS.filter((car) => limit === null || car.km <= limit);

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Kilometres"
        summary={limit === null ? null : `Under ${km(limit)}`}
        onClear={() => setLimit(null)}
        defaultOpen
      >
        <UpperLimit
          min={0}
          max={MAX}
          step={STEP}
          value={limit}
          onChange={setLimit}
          buckets={buckets}
          format={km}
          label="Maximum kilometres"
        />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
