"use client";

/**
 * HealthCard demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { healthHealthy } from "@/registry/dahomey/neonui/health-card/fixtures";
import { HealthCard } from "@/registry/dahomey/neonui/health-card/health-card";

export const HealthCardDemo = () => (
  <HealthCard className="w-full max-w-sm" {...healthHealthy} />
);

export default HealthCardDemo;
