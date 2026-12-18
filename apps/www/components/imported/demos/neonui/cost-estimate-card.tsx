"use client";

/**
 * CostEstimateCard demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CostEstimateCard } from "@/registry/dahomey/neonui/cost-estimate-card/cost-estimate-card";
import { costLines, spendingLimit } from "@/registry/dahomey/neonui/cost-estimate-card/fixtures";

export const CostEstimateCardDemo = () => (
  <CostEstimateCard
    className="w-full max-w-md"
    lines={costLines}
    period="Feb 1 – Feb 14"
    plan="scale"
    spendingLimit={spendingLimit}
  />
);

export default CostEstimateCardDemo;
