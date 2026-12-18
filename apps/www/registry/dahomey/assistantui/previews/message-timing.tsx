"use client";

/**
 * Timing footer, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  MessageTiming,
  type TimingStat,
} from "../elements/message-timing";
import { useElapsed, useStoryPhases } from "./hooks/use-demo";

const PHASES = [2600, 0] as const;

export function MessageTimingDemo() {
  const { phase, running } = useStoryPhases(PHASES);
  const streaming = running && phase === 0;
  const tenths = useElapsed(running && streaming);

  const stats: TimingStat[] = streaming
    ? [
        { label: "1er jeton", value: "0,4 s" },
        { label: "écoulé", value: `${(tenths / 10).toFixed(1).replace(".", ",")} s` },
        { label: "jetons/s", value: "58" },
      ]
    : [
        { label: "1er jeton", value: "0,4 s" },
        { label: "total", value: "2,6 s" },
        { label: "jetons/s", value: "61" },
        { label: "jetons", value: "1 204" },
        { label: "coût", value: "0,018 €" },
      ];

  return <MessageTiming stats={stats} streaming={streaming} />;
}
