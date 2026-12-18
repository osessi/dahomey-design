"use client";

/**
 * SchemaExplorer demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tables } from "@/registry/dahomey/neonui/schema-explorer/fixtures";
import { SchemaExplorer } from "@/registry/dahomey/neonui/schema-explorer/schema-explorer";

export const SchemaExplorerDemo = () => (
  <SchemaExplorer
    className="w-full max-w-md"
    defaultExpanded={["projects"]}
    tables={tables}
  />
);

export default SchemaExplorerDemo;
