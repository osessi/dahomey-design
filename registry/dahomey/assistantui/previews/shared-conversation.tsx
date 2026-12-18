"use client";

/**
 * Shared conversation, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  SharedConversation,
  type SharedTurn,
} from "../elements/shared-conversation";

const TURNS: readonly SharedTurn[] = [
  {
    id: "1",
    role: "user",
    text: "Pourquoi le brouillon a-t-il survécu au changement de fil ?",
  },
  {
    id: "2",
    role: "assistant",
    text: "La zone de saisie lisait l'emplacement de l'ancien fil. Le vider au changement corrige le problème à la source.",
  },
];

export function SharedConversationDemo() {
  return (
    <SharedConversation
      title="Brouillon restauré d'un fil à l'autre"
      sharedBy="Aïcha Bello"
      sharedAt="il y a 2 jours"
      turns={TURNS}
    />
  );
}
