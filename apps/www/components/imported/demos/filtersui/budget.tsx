"use client";

/**
 * Budget demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Budget, budgetRange, type BudgetValue } from "@/registry/dahomey/filtersui/filters/budget";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

const CARS = [
  { name: "Nalu Rivo", price: 12900 },
  { name: "Kaori Lyre", price: 17900 },
  { name: "Sahel Élan", price: 19400 },
  { name: "Savane Brise", price: 21900 },
  { name: "Ondine 3", price: 22800 },
  { name: "Kora Récif", price: 24500 },
  { name: "Tamari Sentier", price: 26100 },
  { name: "Ondine Falaise", price: 27400 },
  { name: "Kora Colline", price: 28600 },
  { name: "Savane Dune", price: 29900 },
  { name: "Sahel Mesa", price: 31200 },
  { name: "Nalu Sprint", price: 32400 },
  { name: "Tamari Brousse", price: 33800 },
  { name: "Savane Lagon", price: 34900 },
  { name: "Velka Tigre", price: 36300 },
  { name: "Voltis Arc 3", price: 38700 },
  { name: "Brava Comète", price: 41500 },
  { name: "Rocca Sauvage", price: 43900 },
  { name: "Nalu Crête", price: 46500 },
  { name: "Brava Atlas", price: 52900 },
  { name: "Orsa Trident", price: 54800 },
  { name: "Cerra Quartz", price: 58200 },
  { name: "Lumea Lune", price: 66900 },
  { name: "Marlo Mistral", price: 89900 },
];

const MIN = 0;
const MAX = 100000;
const BARS = 20;
// An example rate for the estimate. Use the rate your lender quotes.
const RATE = 6.9;

const whole = new Intl.NumberFormat("en-US");
const money = (value: number) => `$${whole.format(value)}`;
const short = (value: number) => `$${Math.round(value / 1000)}k`;

const buckets = Array.from({ length: BARS }, () => 0);
for (const { price } of CARS) buckets[Math.min(BARS - 1, Math.floor(((price - MIN) / (MAX - MIN)) * BARS))] += 1;

function summaryOf(budget: BudgetValue) {
  if (budget.by === "monthly") return budget.monthly === null ? null : `${money(budget.monthly)} a month`;
  const [low, high] = budget.range;
  if (low !== null && high !== null) return `${short(low)} to ${short(high)}`;
  if (high !== null) return `Under ${short(high)}`;
  if (low !== null) return `Over ${short(low)}`;
  return null;
}

export default function BudgetExample() {
  const [budget, setBudget] = useState<BudgetValue>({ by: "monthly", monthly: 450, term: 60, down: 3000 });
  const [low, high] = budgetRange(budget, RATE);
  const results = CARS.filter((car) => (low === null || car.price >= low) && (high === null || car.price <= high));

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Budget"
        summary={summaryOf(budget)}
        onClear={() => setBudget(budget.by === "total" ? { by: "total", range: [null, null] } : { ...budget, monthly: null })}
        defaultOpen
      >
        <Budget value={budget} onChange={setBudget} min={MIN} max={MAX} step={2500} buckets={buckets} rate={RATE} format={money} />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
