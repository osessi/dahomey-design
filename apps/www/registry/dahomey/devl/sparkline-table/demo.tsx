/**
 * Sparkline Table, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SparklineTable } from "./sparkline-table";

export default function SparklineTableDemo() {
  return <SparklineTable caption="p95 latency, last 24 hours" title="API endpoints" />;
}
