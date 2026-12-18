"use client";

/**
 * ComputeStatus demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ComputeStatus } from "@/registry/dahomey/neonui/compute-status/compute-status";
import { computeActive } from "@/registry/dahomey/neonui/compute-status/fixtures";

export const ComputeStatusDemo = () => (
  <ComputeStatus variant="panel" {...computeActive} />
);

export default ComputeStatusDemo;
