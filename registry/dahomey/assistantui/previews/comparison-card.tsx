"use client";

/**
 * Comparison, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ComparisonCard,
  type ComparisonOption,
} from "../elements/comparison-card";

const TRAITS = ["Flux", "Plusieurs fils", "Auto-hébergé"] as const;

const OPTIONS: readonly ComparisonOption[] = [
  {
    id: "local",
    name: "Moteur local",
    headline: "Vous pilotez la boucle",
    traits: ["Flux", "Plusieurs fils", "Auto-hébergé"],
  },
  {
    id: "external",
    name: "Magasin externe",
    headline: "Votre état fait foi",
    traits: ["Flux", "Plusieurs fils", false],
  },
];

export function ComparisonCardDemo() {
  return (
    <ComparisonCard
      traitLabels={TRAITS}
      options={OPTIONS}
      recommendedId="local"
      reason="Vous gardez déjà les messages dans votre propre magasin, mais vous voulez que le moteur gère le flux et les branches : le moteur local demande moins de câblage."
    />
  );
}
