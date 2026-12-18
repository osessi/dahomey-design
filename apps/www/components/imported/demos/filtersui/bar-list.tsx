"use client";

/**
 * Bar list demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { BarList } from "@/registry/dahomey/filtersui/filters/bar-list";
import { formatsFor } from "@/registry/dahomey/filtersui/lib/format";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";
import { Segmented } from "@/registry/dahomey/filtersui/ui/segmented";

type Body = "SUV" | "Sedan" | "Truck";

// Cars in stock per make and body style.
const STOCK: Record<string, Record<Body, number>> = {
  Savane: { SUV: 12, Sedan: 9, Truck: 4 },
  Kora: { SUV: 9, Sedan: 11, Truck: 1 },
  Brava: { SUV: 7, Sedan: 2, Truck: 12 },
  Sahel: { SUV: 8, Sedan: 4, Truck: 0 },
  Voltis: { SUV: 6, Sedan: 5, Truck: 1 },
  Marlo: { SUV: 3, Sedan: 1, Truck: 8 },
  Nalu: { SUV: 6, Sedan: 3, Truck: 0 },
  Bastia: { SUV: 0, Sedan: 0, Truck: 9 },
  Ondine: { SUV: 5, Sedan: 2, Truck: 0 },
  Tamari: { SUV: 5, Sedan: 1, Truck: 0 },
};

const MAKES = Object.keys(STOCK);
const BODIES: Body[] = ["SUV", "Sedan", "Truck"];

// How many cars match, for any makes ([] is all) and one body style (null is any).
const count = (makes: string[], body: Body | null) =>
  (makes.length ? makes : MAKES).reduce((n, make) => n + BODIES.reduce((m, b) => m + (body === null || body === b ? STOCK[make][b] : 0), 0), 0);

const summaryOf = (makes: string[]) =>
  makes.length === 0 ? null : makes.length <= 2 ? makes.join(", ") : `${makes.slice(0, 2).join(", ")} +${makes.length - 2}`;

export default function MakeBarsExample({ locale = "en-US" }: { locale?: string }) {
  const { number } = formatsFor(locale);
  const carCount = (n: number) => (n === 1 ? "1 car" : `${number(n)} cars`);
  const [makes, setMakes] = useState<string[]>(["Savane"]);
  const [body, setBody] = useState<Body | null>(null);

  // Each count leaves its own filter out, so it says what picking that option would give.
  const makeOptions = MAKES.map((make) => ({ value: make, label: make, count: count([make], body) }));
  const bodyOptions = [{ value: null, label: "Any" }, ...BODIES.map((b) => ({ value: b, label: b, count: count(makes, b) }))];

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-3">
      <FilterCard title="Make" summary={summaryOf(makes)} onClear={() => setMakes([])} defaultOpen>
        <BarList label="Make" noun="makes" options={makeOptions} value={makes} onChange={setMakes} countLabel={carCount} locale={locale} />
      </FilterCard>
      <FilterCard title="Body style" summary={body} onClear={() => setBody(null)} defaultOpen>
        <Segmented label="Body style" options={bodyOptions} value={body} onChange={setBody} countLabel={carCount} locale={locale} />
      </FilterCard>
      <p aria-live="polite" className="px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{number(count(makes, body))}</span> <span className="text-[var(--muted-foreground)]">{count(makes, body) === 1 ? "car" : "cars"}</span>
      </p>
    </div>
  );
}
