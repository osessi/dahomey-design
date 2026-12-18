'use client';

/**
 * Assistant, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Chip } from '../../ui/chip/Chip';

/**
 * Three short things to ask, above the composer when the conversation is empty or has come to an
 * end: one press asks it. They are suggestions, so quiet bordered chips.
 */
export function SuggestedPrompts({
  prompts,
  onPick,
}: {
  prompts: string[];
  onPick: (prompt: string) => void;
}) {
  return (
    <div role="group" aria-label="Suggested questions" className="gap-ws-3 flex flex-wrap">
      {prompts.map((prompt) => (
        <Chip key={prompt} variant="secondary" style="border">
          <Chip.Action onClick={() => onPick(prompt)}>
            <Chip.Label>{prompt}</Chip.Label>
          </Chip.Action>
        </Chip>
      ))}
    </div>
  );
}
