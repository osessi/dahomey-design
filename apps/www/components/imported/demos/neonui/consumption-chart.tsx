"use client";

/**
 * ConsumptionChart demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import type { ConsumptionGranularityOption } from "@/registry/dahomey/neonui/consumption-chart/consumption-chart";
import { ConsumptionChart } from "@/registry/dahomey/neonui/consumption-chart/consumption-chart";
import { dailyConsumption, hourlyConsumption, series } from "@/registry/dahomey/neonui/consumption-chart/fixtures";

export const ConsumptionChartDemo = () => {
  const [granularity, setGranularity] =
    useState<ConsumptionGranularityOption>("daily");

  return (
    <ConsumptionChart
      className="w-full max-w-3xl"
      data={granularity === "hourly" ? hourlyConsumption : dailyConsumption}
      granularities={["hourly", "daily"]}
      granularity={granularity}
      meteredThrough="metered through 21:40 UTC · ~15m behind"
      onGranularityChange={setGranularity}
      series={series}
      title="storage"
    />
  );
};

export default ConsumptionChartDemo;
