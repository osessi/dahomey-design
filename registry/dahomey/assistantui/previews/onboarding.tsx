"use client";

/**
 * Onboarding, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  Onboarding,
  type OnboardingStep,
} from "../elements/onboarding";

const STEPS: readonly OnboardingStep[] = [
  {
    title: "Interrogez votre propre code",
    body: "Il lit le dépôt que vous lui indiquez : vos questions peuvent être précises plutôt que générales.",
    example: "Pourquoi la zone de saisie se redessine-t-elle à chaque frappe ?",
  },
  {
    title: "Laissez-le travailler",
    body: "Il peut modifier des fichiers et lancer vos tests, et vous montre les changements avant de les appliquer.",
    example: "Corrige le test du convertisseur qui échoue et ajoute un cas de non-régression.",
  },
  {
    title: "Gardez la main",
    body: "Chaque appel d'outil est visible, et toute action à effet attend votre accord.",
    example: "Lance tous les tests et résume ce qui a cassé.",
  },
];

export function OnboardingDemo() {
  const [index, setIndex] = useState(0);

  return (
    <Onboarding
      steps={STEPS}
      index={index}
      onNext={() => setIndex((current) => (current + 1) % STEPS.length)}
      onSkip={() => setIndex(0)}
    />
  );
}
