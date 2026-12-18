"use client";

/**
 * Reasoning effort, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  ReasoningEffort,
  type EffortLevel,
} from "../elements/reasoning-effort";
import { useStoryPhases } from "./hooks/use-demo";

const LEVELS: readonly EffortLevel[] = [
  { key: "low", label: "Faible", budget: 2_000 },
  { key: "medium", label: "Moyen", budget: 8_000 },
  { key: "high", label: "Élevé", budget: 24_000 },
  { key: "max", label: "Maximal", budget: 64_000 },
];

const PHASES = [900, 900, 900, 900, 0] as const;
const SPENT = [0.14, 0.29, 0.41, 0.52, 0.58] as const;

export function ReasoningEffortDemo() {
  const { phase } = useStoryPhases(PHASES);
  const [selectedKey, setSelectedKey] = useState("high");
  const level = LEVELS.find((item) => item.key === selectedKey);
  const budget = level?.budget ?? 0;
  const ratio = SPENT[Math.min(phase, SPENT.length - 1)] ?? 0;

  return (
    <ReasoningEffort
      levels={LEVELS}
      selectedKey={selectedKey}
      spent={Math.round(budget * ratio)}
      onSelect={setSelectedKey}
    />
  );
}
