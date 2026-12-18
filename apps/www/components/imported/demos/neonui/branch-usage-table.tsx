"use client";

/**
 * BranchUsageTable demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BranchUsageTable } from "@/registry/dahomey/neonui/branch-usage-table/branch-usage-table";
import { branchColumns, branchRows } from "@/registry/dahomey/neonui/branch-usage-table/fixtures";

export const BranchUsageTableDemo = () => (
  <BranchUsageTable
    className="w-full max-w-2xl"
    columns={branchColumns}
    meteredThrough="metered through 21:40 UTC · ~15m behind"
    rows={branchRows}
    topN={6}
  />
);

export default BranchUsageTableDemo;
