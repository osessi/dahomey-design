"use client";

/**
 * Ratio balancer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RatioBalancer } from "@/registry/dahomey/hairline/ratio-balancer";
import "./_sounds";

import { stub } from "../stub";

const setRatios = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<RatioBalancer
  label="Compute allocation"
  defaultSegments={[
    { id: "eval", label: "Evaluation", ratio: 45 },
    { id: "batch", label: "Batch tasks", ratio: 35 },
    { id: "dev", label: "Dev testing", ratio: 20 },
  ]}
  onValueCommit={setRatios}
/>
    </div>
  );
}
