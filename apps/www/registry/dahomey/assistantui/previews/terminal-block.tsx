"use client";

/**
 * Terminal block, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TerminalBlock } from "../elements/terminal-block";
import { useStoryPhases } from "./hooks/use-demo";

const LINES = [
  "LANCEMENT /app",
  "✓ la saisie restaure le brouillon au changement (12 ms)",
  "✓ la saisie vide le brouillon après envoi (9 ms)",
  "✓ la saisie garde les pièces jointes par fil (11 ms)",
  "Tests 3 réussis (3)",
] as const;

const PHASES = [700, 700, 700, 700, 700, 2500] as const;

function TerminalBlockStory({ variant }: { variant: "paper" | "ink" }) {
  const { phase } = useStoryPhases(PHASES);
  const done = phase >= LINES.length;
  const visibleCount = Math.min(phase + 1, LINES.length);

  return (
    <TerminalBlock
      command="npm test composer"
      lines={LINES}
      visibleCount={visibleCount}
      done={done}
      variant={variant}
    />
  );
}

export function TerminalBlockDemo() {
  return <TerminalBlockStory variant="paper" />;
}

export function TerminalBlockInkDemo() {
  return <TerminalBlockStory variant="ink" />;
}

export function TerminalBlockFailedDemo() {
  return (
    <TerminalBlock
      cwd="~/atlantique-fret"
      command="npm run build"
      lines={[
        "\u001b[1mConstruction du paquet\u001b[0m",
        "\u001b[2mVérification des points d'entrée\u001b[0m",
      ]}
      stderr={["Erreur : export manquant dans ./runtime"]}
      visibleCount={3}
      done
      exitCode={1}
      durationMs={1200}
    />
  );
}
