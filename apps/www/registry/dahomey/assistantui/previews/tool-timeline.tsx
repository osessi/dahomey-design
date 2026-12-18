"use client";

/**
 * Tool timeline, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  FileSearchIcon,
  PenLineIcon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react";
import {
  ToolTimeline,
  type TimelineStat,
  type TimelineStep,
} from "../elements/tool-timeline";
import { useElapsed, useStoryPhases } from "./hooks/use-demo";

const STEPS: TimelineStep[] = [
  {
    verb: "Réflexion",
    chip: "plan de la modification",
    icon: SparklesIcon,
  },
  {
    verb: "Lu",
    chip: "thread.tsx",
    icon: FileSearchIcon,
  },
  {
    verb: "Lancé",
    chip: "tests unitaires",
    icon: TerminalIcon,
  },
  {
    verb: "Modifié",
    chip: "composer.tsx",
    icon: PenLineIcon,
  },
];

const STATS: TimelineStat[] = [
  { file: "composer.tsx", added: 14, removed: 3 },
  { file: "use-draft.ts", added: 42 },
];

const PHASES = [1000, 1000, 1000, 1000, 2400, 0] as const;

export function ToolTimelineDemo() {
  const { phase, running, takeOver } = useStoryPhases(PHASES);
  const [userOpen, setUserOpen] = useState<boolean | null>(null);

  const streaming = running && phase < STEPS.length;
  const elapsed = useElapsed(streaming);
  const open = running ? phase !== PHASES.length - 1 : (userOpen ?? false);
  const visibleSteps = streaming ? phase + 1 : STEPS.length;

  return (
    <ToolTimeline
      steps={STEPS}
      visibleSteps={visibleSteps}
      streaming={streaming}
      open={open}
      onOpenChange={(next) => {
        takeOver();
        setUserOpen(next);
      }}
      restingLabel="4 étapes · 2 fichiers modifiés"
      activeLabel={`Au travail depuis ${Math.floor(elapsed / 10)} s`}
      stats={STATS}
    />
  );
}
