"use client";

/**
 * Canvas, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  CanvasSplit,
  CanvasSplitBody,
  CanvasSplitDocument,
  CanvasSplitHeader,
  CanvasSplitLine,
  CanvasSplitMessage,
  CanvasSplitThread,
} from "../elements/canvas-split";
import { useStoryPhases } from "./hooks/use-demo";

const MESSAGES = [
  {
    id: "u1",
    speaker: "user" as const,
    text: "Rédige la note de migration de la 0.14",
  },
  {
    id: "a1",
    speaker: "assistant" as const,
    text: "Je l'ouvre dans le canevas. Rédaction en cours.",
  },
];

const LINES: readonly { text: string; heading?: boolean }[] = [
  { text: "Passer à la 0.14", heading: true },
  {
    text: "La zone de saisie gère désormais son brouillon : le `useState` du parent n'est plus lu.",
  },
  {
    text: "Remplacez le brouillon local par `useDraft(threadId)` et retirez l'effet de réhydratation.",
  },
  {
    text: "Un fil quitté en pleine saisie garde son propre brouillon au lieu d'hériter du précédent.",
  },
];

const PHASES = [900, 900, 900, 900, 0] as const;

export function CanvasSplitDemo() {
  const { phase } = useStoryPhases(PHASES);
  const visible = Math.min(phase, LINES.length);

  return (
    <CanvasSplit>
      <CanvasSplitThread>
        {MESSAGES.map((message) => (
          <CanvasSplitMessage key={message.id} speaker={message.speaker}>
            {message.text}
          </CanvasSplitMessage>
        ))}
      </CanvasSplitThread>
      <CanvasSplitDocument>
        <CanvasSplitHeader
          title="migration-0.14.md"
          version={3}
          saved={visible >= LINES.length}
          onCopy={() => undefined}
          onClose={() => undefined}
        />
        <CanvasSplitBody writing={visible < LINES.length}>
          {LINES.slice(0, visible).map((line) => (
            <CanvasSplitLine
              key={line.text}
              {...(line.heading ? { heading: true } : {})}
            >
              {line.text}
            </CanvasSplitLine>
          ))}
        </CanvasSplitBody>
      </CanvasSplitDocument>
    </CanvasSplit>
  );
}
