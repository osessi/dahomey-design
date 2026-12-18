"use client";

/**
 * Guardrail notice, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GuardrailNotice } from "../elements/guardrail-notice";

const ALTERNATIVES = [
  "Expliquer comment une limite de débit protège de cela",
  "Vérifier mon propre service face à la même faille",
];

export function GuardrailNoticeDemo() {
  return (
    <GuardrailNotice
      title="Je ne peux pas aider pour cela"
      explanation="La demande porte sur une attaque contre une infrastructure qui ne vous appartient pas. Je peux vous aider sur le versant défensif du même problème."
      policy="règle"
      alternatives={ALTERNATIVES}
      onPick={() => undefined}
    />
  );
}
