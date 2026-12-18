"use client";

/**
 * DBConnectionCard demo, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DBConnectionCard } from "@/registry/dahomey/neonui/db-connection-card/db-connection-card";
import { connectionDefault } from "@/registry/dahomey/neonui/db-connection-card/fixtures";

export const DBConnectionCardDemo = () => (
  <DBConnectionCard className="w-full max-w-md" {...connectionDefault} />
);

export default DBConnectionCardDemo;
