"use client";

/**
 * Range ruler demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RangeRuler } from "@/registry/dahomey/hairline/range-ruler";
import "./_sounds";

import { stub } from "../stub";

const setRange = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<RangeRuler
  label="Price interval"
  min={0}
  max={500}
  step={5}
  unit="$"
  defaultValue={[50, 250]}
  onValueCommit={setRange}
/>
    </div>
  );
}
