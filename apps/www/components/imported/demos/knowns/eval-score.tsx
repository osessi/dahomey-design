"use client";

/**
 * Eval score demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EvalScore } from "@/registry/dahomey/knowns/blocks/analytics/eval-score";

const criteria = (a: number, g: number, l: number) => [
  { label: "Exactitude", note: "Conforme à la réponse de référence", score: a, max: 50 },
  { label: "Ancrage", note: "Chaque affirmation s'appuie sur une source", score: g, max: 30 },
  { label: "Latence", note: "Réponse médiane sous 2 secondes", score: l, max: 20 },
];

export default function Demo() {
  return (
    <div className="w-[420px]">
      <EvalScore
        title="Évaluation de l'agent support"
        description="Jeu réservé, 240 questions"
        runs={[
          { label: "Essai 13", date: "11 nov.", criteria: criteria(46, 27, 16) },
          { label: "Essai 14", date: "14 nov.", criteria: criteria(49, 29, 18) },
        ]}
        ratings={[
          { min: 90, label: "Excellent" },
          { min: 75, label: "Bon" },
          { min: 50, label: "Correct" },
          { min: 0, label: "À revoir" },
        ]}
      />
    </div>
  );
}
