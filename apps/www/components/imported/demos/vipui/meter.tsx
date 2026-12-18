"use client";

/**
 * Jauge de quota demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { Meter } from "@/registry/dahomey/vipui/ui/meter";
import { Slider } from "@/registry/dahomey/vipui/ui/slider";

function MeterDemo() {
  const [value, setValue] = useState(65);
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Meter
        label="Storage used"
        value={value}
        valueLabel={`${value} GB of 100 GB`}
      />
      <Slider
        label="Adjust usage"
        value={value}
        formatOptions={{ style: "unit", unit: "gigabyte" }}
        onChange={(next) => setValue(Number(next))}
      />
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Jauge de quota</h2>
      <MeterDemo />
    </>
  );
}
