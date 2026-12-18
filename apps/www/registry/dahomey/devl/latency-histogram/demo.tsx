/**
 * Latency Histogram, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LatencyHistogram } from "./latency-histogram";

export default function LatencyHistogramDemo() {
  return <LatencyHistogram caption="POST /v1/checkout · last hour" defaultRange={[750, 1050]} defaultScale="log" title="Request latency" />;
}
