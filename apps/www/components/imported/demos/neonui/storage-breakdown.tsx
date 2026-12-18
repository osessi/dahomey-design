"use client";

/**
 * StorageBreakdown demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { storageSegments } from "@/registry/dahomey/neonui/storage-breakdown/fixtures";
import { StorageBreakdown } from "@/registry/dahomey/neonui/storage-breakdown/storage-breakdown";

export const StorageBreakdownDemo = () => (
  <StorageBreakdown
    className="w-full max-w-md"
    period="Feb 1 – Feb 14"
    segments={storageSegments}
    unit="GB-mo"
  />
);

export default StorageBreakdownDemo;
