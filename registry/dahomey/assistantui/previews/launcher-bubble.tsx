"use client";

/**
 * Launcher, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { LauncherBubble } from "../elements/launcher-bubble";
import { useStoryPhases } from "./hooks/use-demo";

const PROMPTS = [
  "Comment ajouter une liste de fils ?",
  "Qu'est-ce qui change en 0.14 ?",
  "Montre-moi un exemple de magasin externe",
];

const PHASES = [1200, 0] as const;

export function LauncherBubbleDemo() {
  const { phase, takeOver } = useStoryPhases(PHASES);
  const [override, setOverride] = useState<boolean | null>(null);
  const open = override ?? phase >= 1;

  return (
    <LauncherBubble
      open={open}
      unread={2}
      greeting="Besoin d'un coup de main ?"
      prompts={PROMPTS}
      onPick={() => undefined}
      onStart={() => undefined}
      onToggle={() => {
        takeOver();
        setOverride(!open);
      }}
    />
  );
}
