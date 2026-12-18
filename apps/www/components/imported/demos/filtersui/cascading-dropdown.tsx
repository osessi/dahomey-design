"use client";

/**
 * Cascading dropdown demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { CascadingDropdown, type CascadeOption } from "@/registry/dahomey/filtersui/filters/cascading-dropdown";
import { formatsFor } from "@/registry/dahomey/filtersui/lib/format";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

// Cars in stock per make and model.
const STOCK: Record<string, Record<string, number>> = {
  Savane: { Dune: 11, Brise: 7, Lagon: 5, Roc: 3 },
  Kora: { Récif: 9, "Colline": 8, Escale: 4 },
  Brava: { "Atlas": 10, Évasion: 5, Comète: 2 },
  Voltis: { "Arc Y": 6, "Arc 3": 5 },
  Sahel: { Mesa: 6, "Ion 5": 3 },
  Nalu: { Sprint: 5, E6: 4 },
  Ondine: { "Falaise": 6, "Spider": 1 },
  Tamari: { Brousse: 4, Forester: 3 },
};

const sum = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0);
const TOTAL = Object.values(STOCK).reduce((n, models) => n + sum(models), 0);

const OPTIONS: CascadeOption[] = Object.entries(STOCK).map(([make, models]) => ({
  value: make,
  label: make,
  count: sum(models),
  children: Object.entries(models).map(([model, count]) => ({ value: model, label: model, count })),
}));

type Pick = [string | null, string | null];

export default function MakeModelExample({ locale = "en-US" }: { locale?: string }) {
  const { number } = formatsFor(locale);
  const carCount = (n: number) => (n === 1 ? "1 car" : `${number(n)} cars`);
  const [pick, setPick] = useState<Pick>(["Savane", null]);
  const [make, model] = pick;
  const results = make === null ? TOTAL : model === null ? sum(STOCK[make]) : STOCK[make][model];

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Make and model"
        summary={make && (model ? `${make} ${model}` : make)}
        onClear={() => setPick([null, null])}
        defaultOpen
      >
        <CascadingDropdown
          options={OPTIONS}
          value={pick}
          onChange={setPick}
          labels={{ first: "Make", second: "Model" }}
          anyLabels={{ first: "Any make", second: "Any model" }}
          waitingText="Pick a make first"
          secondHeading={(first) => `${first.label} models`}
          popularLabel="Popular"
          countLabel={carCount}
          locale={locale}
        />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{number(results)}</span> <span className="text-[var(--muted-foreground)]">{results === 1 ? "car" : "cars"}</span>
      </p>
    </div>
  );
}
