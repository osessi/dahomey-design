"use client";

/**
 * Work allocation, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Pie, PieChart } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import {
  ChartContainer,
  ChartSelect,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "./chart";

const periods = {
  Current: [48, 72, 36, 24],
  Next: [36, 90, 54, 30],
} as const;
const workstreams = ["Design", "Build", "Test", "Operations"];
const config = {
  hours: { label: "Hours" },
  Design: { label: "Design", color: "var(--brand-2)" },
  Build: { label: "Build", color: "var(--brand-3)" },
  Test: { label: "Test", color: "var(--primary)" },
  Operations: { label: "Operations", color: "var(--muted-foreground)" },
} satisfies ChartConfig;

export default function ChartWorkAllocation() {
  const [period, setPeriod] = useState<keyof typeof periods>("Current");
  const [selected, setSelected] = useState("Design");
  const data = workstreams.map((work, index) => ({
    work,
    hours: periods[period][index],
    fill: `var(--color-${work})`,
  }));
  const total = data.reduce((sum, row) => sum + row.hours, 0);
  const selectedRow = data.find((row) => row.work === selected)!;

  return (
    <Card className="min-w-0" data-chart-recipe="allocation">
      <CardHeader>
        <p className="font-mono text-xs uppercase tracking-widest">
          Allocation / Read the whole and its parts
        </p>
        <CardTitle>
          <h3>Work allocation</h3>
        </CardTitle>
        <CardDescription>
          Planned hours across four workstreams. Illustrative planning data, not tracked time.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid min-w-0 gap-6">
        <div className="flex flex-wrap gap-4">
          <ChartSelect
            label="Allocation period"
            value={period}
            onValueChange={(value) => setPeriod(value as keyof typeof periods)}
            options={Object.keys(periods).map((value) => ({ value, label: value }))}
          />
          <ChartSelect
            label="Inspect workstream"
            value={selected}
            onValueChange={setSelected}
            options={workstreams.map((value) => ({ value, label: value }))}
          />
        </div>
        <dl className="grid gap-4 border-y-2 border-foreground py-4 sm:grid-cols-3" aria-live="polite">
          {[
            ["Total planned", `${total} h`],
            [selected, `${selectedRow.hours} h`],
            ["Share of total", `${((selectedRow.hours / total) * 100).toFixed(1)}%`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <figure aria-label="Planned hours by workstream" className="min-w-0">
          <ChartContainer
            config={config}
            className="mx-auto h-72 w-full max-w-md min-w-0 aspect-auto"
          >
            <PieChart accessibilityLayer>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    nameKey="work"
                    hideLabel
                    formatter={(value, _name, item) => `${item.payload.work}: ${value} h`}
                  />
                }
              />
              <Pie
                data={data}
                dataKey="hours"
                nameKey="work"
                startAngle={0}
                endAngle={-360}
                innerRadius="55%"
                outerRadius="85%"
                paddingAngle={3}
                stroke="var(--foreground)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </PieChart>
          </ChartContainer>
          <figcaption className="mt-3 text-xs leading-5">
            Clockwise from the right: Design, Build, Test, Operations. Use the inspector or table
            for exact values without relying on color.
          </figcaption>
        </figure>
        <output className="border-l-4 border-primary pl-3 text-sm leading-6">
          {selected} accounts for {selectedRow.hours} of {total} planned hours. Changing the
          inspector does not remove other workstreams from the total.
        </output>
        <details className="min-w-0 border-t-2 border-foreground pt-4">
          <summary className="cursor-pointer text-sm font-bold">View allocation data</summary>
          <table className="mt-3 w-full text-left text-xs tabular-nums">
            <caption className="pb-3 text-left">
              {period} period. Shares use the total of all four workstreams.
            </caption>
            <thead>
              <tr>
                {["Workstream", "Hours", "Share"].map((label) => (
                  <th key={label} scope="col" className="border-b-2 border-foreground py-2 pr-2">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.work} className={selected === row.work ? "bg-background" : undefined}>
                  <th scope="row" className="py-3 pr-2">
                    {row.work}
                    {selected === row.work && <span className="sr-only">, selected</span>}
                  </th>
                  <td>{row.hours}</td>
                  <td>{((row.hours / total) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  );
}
