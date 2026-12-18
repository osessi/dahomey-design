"use client";

/**
 * Speaker identity, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  SpeakerIdentity,
  type SpeakerTurn,
} from "../elements/speaker-identity";

const TURNS: readonly SpeakerTurn[] = [
  {
    id: "1",
    kind: "user",
    name: "Vous",
    text: "Trouve pourquoi le convertisseur perd des tours.",
  },
  {
    id: "2",
    kind: "agent",
    name: "Coordinateur",
    detail: "principal",
    text: "Je répartis : un agent lit le convertisseur, un autre lit les tests.",
  },
  {
    id: "3",
    kind: "subagent",
    name: "lecteur",
    detail: "rapide",
    text: "convertMessages s'arrête tôt quand parts est vide.",
  },
  {
    id: "4",
    kind: "tool",
    name: "lire_fichier",
    detail: "42ms",
    text: "src/core/convertMessages.ts",
  },
];

export function SpeakerIdentityDemo() {
  return <SpeakerIdentity turns={TURNS} />;
}
