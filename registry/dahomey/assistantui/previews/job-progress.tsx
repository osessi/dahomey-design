"use client";

/**
 * Long job, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  JobProgress,
  type JobStage,
} from "../elements/job-progress";
import { useStoryPhases } from "./hooks/use-demo";

const STAGES: readonly JobStage[] = [
  { name: "copie", weight: 1, description: "Récupération de la branche" },
  { name: "dépendances", weight: 4, description: "Restauration des dépendances" },
  { name: "compilation", weight: 3, description: "Compilation des paquets" },
  { name: "tests", weight: 2, description: "Exécution des tests" },
];

const PHASES = [1000, 1000, 1000, 1000, 0] as const;
const ETAS = ["environ 4 min", "environ 3 min", "environ 1 min", "quelques secondes"] as const;

export function JobProgressDemo() {
  const { phase, takeOver } = useStoryPhases(PHASES);
  const [cancelledAt, setCancelledAt] = useState<number | undefined>();
  const stageIndex = cancelledAt ?? phase;
  const finished = cancelledAt === undefined && phase === STAGES.length;

  return (
    <JobProgress
      title="Vérifier le correctif en intégration continue"
      stages={STAGES}
      stageIndex={stageIndex}
      stageProgress={0.6}
      eta={ETAS[Math.min(stageIndex, ETAS.length - 1)] ?? "quelques secondes"}
      onCancel={() => {
        takeOver();
        setCancelledAt(phase);
      }}
      outcome={
        cancelledAt !== undefined
          ? {
              status: "cancelled",
              summary: `Annulé pendant l'étape ${STAGES[cancelledAt]?.name ?? "en cours"}.`,
            }
          : finished
            ? {
                status: "partial",
                summary:
                  "Compilation réussie. Tests arrêtés après l'expiration de l'aperçu.",
              }
            : undefined
      }
      elapsedMs={finished ? 72_000 : undefined}
    />
  );
}
