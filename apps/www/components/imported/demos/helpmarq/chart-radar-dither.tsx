"use client";

/**
 * Chart Radar Dither demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChartRadarDither } from "@/registry/dahomey/helpmarq/chart-radar-dither";

const DATA = [
  { label: "Speed", value: 78 },
  { label: "Range", value: 62 },
  { label: "Comfort", value: 85 },
  { label: "Price", value: 40 },
  { label: "Safety", value: 91 },
  { label: "Tech", value: 70 },
];

export default function ChartRadarDitherDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <p className="mb-4 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / chart-radar-dither
        </p>
        <div className="rounded-md border border-border bg-surface-1 p-5">
          <ChartRadarDither data={DATA} title="Model comparison" />
        </div>
      </div>
    </main>
  );
}
