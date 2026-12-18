"use client";

/**
 * Colour swatches demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ColorSwatches } from "@/registry/dahomey/filtersui/filters/color-swatches";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Color = "Black" | "White" | "Gray" | "Silver" | "Blue" | "Red" | "Green" | "Brown";

type Car = { name: string; color: Color };

const CARS: Car[] = [
  { name: "Savane Dune", color: "White" },
  { name: "Kora Récif", color: "Black" },
  { name: "Ondine Falaise", color: "Red" },
  { name: "Voltis Arc 3", color: "White" },
  { name: "Brava Atlas", color: "Gray" },
  { name: "Tamari Brousse", color: "Green" },
  { name: "Sahel Mesa", color: "Silver" },
  { name: "Nalu Crête", color: "Black" },
  { name: "Orsa Trident", color: "Blue" },
  { name: "Brava Comète", color: "Red" },
  { name: "Savane Lagon", color: "Gray" },
  { name: "Kora Colline", color: "Blue" },
];

// The paint for each swatch. Brown has no cars here, so its swatch shows dimmed.
const PAINT: Record<Color, string> = {
  Black: "hsl(220 7% 18%)",
  White: "hsl(60 4% 91%)",
  Gray: "hsl(213 5% 45%)",
  Silver: "hsl(213 6% 72%)",
  Blue: "hsl(219 56% 42%)",
  Red: "hsl(2 59% 45%)",
  Green: "hsl(147 27% 33%)",
  Brown: "hsl(26 30% 32%)",
};

const carCount = (n: number) => (n === 1 ? "1 car" : `${n} cars`);

const options = (Object.keys(PAINT) as Color[]).map((color) => ({
  value: color,
  label: color,
  color: PAINT[color],
  count: CARS.filter((car) => car.color === color).length,
}));

const summaryOf = (picked: Color[]) =>
  picked.length === 0 ? null : picked.length <= 2 ? picked.join(", ") : `${picked.slice(0, 2).join(", ")} +${picked.length - 2}`;

export default function ColourExample() {
  const [colors, setColors] = useState<Color[]>(["Blue", "White"]);
  const results = CARS.filter((car) => colors.length === 0 || colors.includes(car.color));

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Colour"
        summary={summaryOf(colors)}
        onClear={() => setColors([])}
        defaultOpen
      >
        <ColorSwatches label="Colour" options={options} value={colors} onChange={setColors} countLabel={carCount} />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
