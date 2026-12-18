"use client";

/**
 * AI Latency Meter demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  AiLatencyMeter,
  AiLatencyMeterBar,
  AiLatencyMeterCompact,
  AiLatencyMeterHeader,
  AiLatencyMeterStats,
} from "@/registry/dahomey/elements/ai-latency-meter";

export default function AiLatencyMeterDemo() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-md">
      <AiLatencyMeter ttfb={245} totalDuration={1850}>
        <AiLatencyMeterHeader title="Model A response time" />
        <AiLatencyMeterBar />
        <AiLatencyMeterStats />
      </AiLatencyMeter>

      <div className="flex gap-4">
        <AiLatencyMeter ttfb={180} totalDuration={920} variant="compact">
          <span className="text-xs text-muted-foreground">Model B</span>
          <AiLatencyMeterCompact />
        </AiLatencyMeter>
        <AiLatencyMeter ttfb={320} totalDuration={2100} variant="compact">
          <span className="text-xs text-muted-foreground">Model C</span>
          <AiLatencyMeterCompact />
        </AiLatencyMeter>
        <AiLatencyMeter ttfb={95} totalDuration={450} variant="compact">
          <span className="text-xs text-muted-foreground">Gemini</span>
          <AiLatencyMeterCompact />
        </AiLatencyMeter>
      </div>
    </div>
  );
}
