"use client";

/**
 * Task card, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { TaskCard } from "../elements/task-card";
import {
  formatSeconds,
  useElapsed,
  useStoryPhases,
} from "./hooks/use-demo";

const PHASES = [4200, 3000] as const;

export function TaskCardDemo() {
  const [open, setOpen] = useState(false);
  const { phase, running } = useStoryPhases(PHASES);
  const done = phase === 1;
  const elapsed = useElapsed(running && !done);

  return (
    <TaskCard
      label="Relire le moteur"
      meta="recherche"
      state={done ? "done" : "working"}
      elapsed={formatSeconds(elapsed)}
      result={done ? "Chemin utile du moteur trouvé." : undefined}
      open={open}
      onOpenChange={setOpen}
    >
      <p>Lecture du point d'entrée du moteur.</p>
      <p>Vérification du cycle de vie des fils.</p>
      <p>Préparation des conclusions.</p>
    </TaskCard>
  );
}
