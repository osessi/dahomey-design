"use client";

/**
 * UsageCard demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { usageCompute } from "@/registry/dahomey/neonui/usage-card/fixtures";
import { UsageCard } from "@/registry/dahomey/neonui/usage-card/usage-card";

export const UsageCardDemo = () => (
  <UsageCard className="w-full max-w-sm" {...usageCompute} />
);

export default UsageCardDemo;
