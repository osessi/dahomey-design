/**
 * Growth Chart, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GrowthChart } from "./growth-chart";

export default function GrowthChartDemo() {
  return (
    <GrowthChart
      data={[
        { label: "Jan", value: 18400 },
        { label: "Feb", value: 22900 },
        { label: "Mar", value: 21300 },
        { label: "Apr", value: 29800 },
        { label: "May", value: 34900 },
        { label: "Jun", value: 48200 },
      ]}
      hue="emerald"
      title="Record month"
    />
  );
}
