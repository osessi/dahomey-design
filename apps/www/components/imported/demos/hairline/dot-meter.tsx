"use client";

/**
 * Dot meter demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DotMeter } from "@/registry/dahomey/hairline/dot-meter";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<DotMeter
  title="Today’s food"
  total={1479}
  totalUnit="kcal"
  items={[
    { key: "protein", label: "Protein", value: 78, goal: 120, unit: "g" },
    { key: "carbs", label: "Carbs", value: 186, goal: 250, unit: "g" },
    { key: "fat", label: "Fat", value: 47, goal: 70, unit: "g" },
  ]}
/>
    </div>
  );
}
