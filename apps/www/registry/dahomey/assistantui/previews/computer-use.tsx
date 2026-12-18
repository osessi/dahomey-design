"use client";

/**
 * Computer use, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ComputerUse,
  type ComputerStep,
} from "../elements/computer-use";
import { useStoryPhases } from "./hooks/use-demo";

const STEPS: readonly ComputerStep[] = [
  { id: "1", action: "click", target: "Onglet Tickets", x: 22, y: 18 },
  { id: "2", action: "type", target: "« brouillon restauré »", x: 48, y: 32 },
  { id: "3", action: "click", target: "Premier résultat", x: 34, y: 58 },
  { id: "4", action: "scroll", target: "jusqu'aux étapes de reproduction", x: 62, y: 78 },
];

const PHASES = [1300, 1300, 1300, 0] as const;

export function ComputerUseDemo() {
  const { phase } = useStoryPhases(PHASES);

  return (
    <ComputerUse
      url="tickets.example.com/atlantique-fret"
      steps={STEPS}
      activeIndex={phase}
    >
      <div className="flex flex-col gap-2 p-4">
        <span className="bg-foreground/[0.07] h-3 w-28 rounded" />
        <span className="bg-foreground/[0.05] h-2.5 w-full rounded" />
        <span className="bg-foreground/[0.05] h-2.5 w-4/5 rounded" />
        <span className="bg-foreground/[0.05] h-2.5 w-2/3 rounded" />
        <span className="bg-foreground/[0.07] mt-2 h-3 w-20 rounded" />
        <span className="bg-foreground/[0.05] h-2.5 w-3/4 rounded" />
      </div>
    </ComputerUse>
  );
}
