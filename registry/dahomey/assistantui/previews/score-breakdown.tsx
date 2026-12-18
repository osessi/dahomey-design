"use client";

/**
 * Score breakdown, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ScoreBreakdown,
  type ScoreCriterion,
} from "../elements/score-breakdown";
import { useStoryPhases } from "./hooks/use-demo";

const CRITERIA: readonly ScoreCriterion[] = [
  {
    label: "Corrige la cause",
    score: 4.5,
    weight: 3,
    note: "Vide l'emplacement à la source plutôt qu'à l'appel.",
  },
  { label: "Couverture des tests", score: 4, weight: 2 },
  {
    label: "Périmètre maîtrisé",
    score: 3,
    weight: 1,
    note: "Embarque une mise en forme sans rapport.",
  },
];

const PHASES = [600, 600, 0] as const;

export function ScoreBreakdownDemo() {
  const { phase } = useStoryPhases(PHASES);

  return (
    <ScoreBreakdown
      verdict="à valider"
      total={4.1}
      outOf={5}
      criteria={CRITERIA}
      visibleCount={Math.min(phase + 1, CRITERIA.length)}
    />
  );
}
