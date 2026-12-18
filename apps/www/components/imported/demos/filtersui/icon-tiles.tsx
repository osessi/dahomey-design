"use client";

/**
 * Icon tiles demo, from FiltersUI (https://filtersui.com).
 * Copyright (c) 2026 Eugen Eşanu. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { IconTiles } from "@/registry/dahomey/filtersui/filters/icon-tiles";
import { BodyIcon, type BodyStyle } from "@/registry/dahomey/filtersui/demo/body-icons";
import { FilterCard } from "@/registry/dahomey/filtersui/ui/filter-card";

type Car = { name: string; body: BodyStyle };

const CARS: Car[] = [
  { name: "Savane Dune", body: "SUV" },
  { name: "Kora Colline", body: "SUV" },
  { name: "Nalu Crête", body: "SUV" },
  { name: "Savane Lagon", body: "Sedan" },
  { name: "Voltis Arc 3", body: "Sedan" },
  { name: "Brava Atlas", body: "Truck" },
  { name: "Savane Roc", body: "Truck" },
  { name: "Velka Fennec GT", body: "Hatchback" },
  { name: "Brava Comète", body: "Coupe" },
  { name: "Savane Caravane", body: "Minivan" },
  { name: "Brava Navette", body: "Van" },
  { name: "Ondine Spider", body: "Convertible" },
];

const BODIES: BodyStyle[] = ["SUV", "Sedan", "Truck", "Hatchback", "Coupe", "Minivan", "Van", "Convertible"];

const carCount = (n: number) => (n === 1 ? "1 car" : `${n} cars`);

const options = BODIES.map((body) => ({
  value: body,
  label: body,
  icon: <BodyIcon body={body} />,
  count: CARS.filter((car) => car.body === body).length,
}));

const summaryOf = (picked: BodyStyle[]) =>
  picked.length === 0 ? null : picked.length <= 2 ? picked.join(", ") : `${picked.slice(0, 2).join(", ")} +${picked.length - 2}`;

export default function BodyStyleExample() {
  const [bodies, setBodies] = useState<BodyStyle[]>(["SUV"]);
  const results = CARS.filter((car) => bodies.length === 0 || bodies.includes(car.body));

  return (
    <div className="w-full max-w-[320px]">
      <FilterCard
        title="Body style"
        summary={summaryOf(bodies)}
        onClear={() => setBodies([])}
        defaultOpen
      >
        <IconTiles label="Body style" options={options} value={bodies} onChange={setBodies} countLabel={carCount} />
      </FilterCard>
      <p aria-live="polite" className="mt-3 px-4 text-[14px] leading-5 tabular-nums">
        <span className="font-medium">{results.length}</span> <span className="text-[var(--muted-foreground)]">of {CARS.length} cars</span>
      </p>
    </div>
  );
}
