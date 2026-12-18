"use client";

/**
 * Quota, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { QuotaBanner } from "../elements/quota-banner";
import { useStoryPhases } from "./hooks/use-demo";

const PHASES = [1400, 1400, 0] as const;
const USED = [32, 44, 47] as const;

export function QuotaBannerDemo() {
  const { phase } = useStoryPhases(PHASES);

  return (
    <QuotaBanner
      used={USED[Math.min(phase, USED.length - 1)] ?? 47}
      limit={50}
      unit="messages"
      resetsIn="3 h 12 min"
      upgradeLabel="Passer à l'offre supérieure"
    />
  );
}
