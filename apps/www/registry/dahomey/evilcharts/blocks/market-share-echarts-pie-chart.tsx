"use client";

/**
 * market-share-echarts-pie-chart, from EvilCharts (https://evilcharts.com).
 * Copyright (c) 2026 Gurbinder. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EChartsPieChart, type ChartConfig } from "../charts/echarts-pie-chart";
import { cn } from "@/lib/utils";
import { useState } from "react";

const SERIES = [
  { key: "skyline", label: "Skyline", value: 27, swatch: "bg-foreground" },
  { key: "datawell", label: "Datawell", value: 21, swatch: "bg-foreground" },
  { key: "cloudpeak", label: "Cloudpeak", value: 13, swatch: "bg-foreground" },
  { key: "taskbridge", label: "Taskbridge", value: 21, swatch: "bg-muted-foreground" },
  { key: "insightloop", label: "Insightloop", value: 6, swatch: "bg-muted-foreground" },
  {
    key: "streamforge",
    label: "Streamforge",
    value: 12,
    swatch: "bg-muted-foreground",
  },
] as const;

const chartData = [...SERIES].reverse().map(({ key, value }) => ({
  product: key,
  value,
  share: `${value}%`,
}));

const chartConfig = {
  skyline: { label: "Skyline", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
  datawell: { label: "Datawell", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
  cloudpeak: { label: "Cloudpeak", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
  taskbridge: { label: "Taskbridge", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
  insightloop: { label: "Insightloop", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
  streamforge: { label: "Streamforge", colors: { light: ["var(--brand-2)"], dark: ["var(--brand-2)"] } },
} satisfies ChartConfig;

const TOTAL = SERIES.reduce((sum, { value }) => sum + value, 0);

export function EChartsMarketSharePieChart() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="@container flex h-full w-full flex-col p-4">
      <div className="relative min-h-0 w-full flex-1">
        <EChartsPieChart
          data={chartData}
          config={chartConfig}
          dataKey="value"
          nameKey="product"
          className="h-full w-full"
          selectedSector={selected}
          onSelectionChange={(selection) => setSelected(selection?.dataKey ?? null)}
        >
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie
            isClickable
            innerRadius="52%"
            outerRadius="94%"
            paddingAngle={3}
            startAngle={90}
            endAngle={-270}
          >
            <EChartsPieChart.Label dataKey="share" />
          </EChartsPieChart.Pie>
        </EChartsPieChart>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-primary text-xl font-semibold tracking-tight @xl:text-3xl">
            ${TOTAL}B
          </span>
          <span className="text-muted-foreground text-[10px] @xl:text-xs">Ecosystem value</span>
        </div>
      </div>

      <div className="border-border mt-3 grid grid-flow-col grid-cols-2 grid-rows-3 gap-x-6 gap-y-1.5 border-t pt-3">
        {SERIES.map(({ key, label, value, swatch }) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            onClick={() => setSelected((prev) => (prev === key ? null : key))}
            className={cn(
              "flex cursor-pointer items-center gap-2 text-left text-xs transition-opacity",
              selected !== null && selected !== key && "opacity-40",
            )}
          >
            <span className={cn("size-3 shrink-0 rounded-[3px]", swatch)} />
            <span className="text-primary font-medium">{label}</span>
            <span className="text-muted-foreground">${value}B</span>
            <span className="text-muted-foreground/60">({value}%)</span>
          </button>
        ))}
      </div>
    </div>
  );
}
