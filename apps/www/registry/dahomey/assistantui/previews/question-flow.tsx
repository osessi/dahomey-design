"use client";

/**
 * Question flow, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  QuestionFlow,
  type QuestionFlowStep,
} from "../elements/question-flow";

const STEPS: readonly QuestionFlowStep[] = [
  {
    id: "audience",
    question: "Qui doit recevoir le point d'avancement ?",
    options: [
      { id: "team", label: "L'équipe projet" },
      { id: "leads", label: "Les responsables de service" },
      { id: "company", label: "Toute l'entreprise" },
    ],
  },
  {
    id: "topics",
    question: "Que doit couvrir ce point ?",
    description: "Choisissez tout ce qui doit y figurer.",
    selectionMode: "multiple",
    minSelections: 1,
    options: [
      { id: "milestones", label: "Jalons" },
      { id: "risks", label: "Risques ouverts" },
      { id: "next", label: "Prochaines étapes" },
    ],
  },
  {
    id: "timing",
    question: "Quand l'envoyer ?",
    options: [
      { id: "today", label: "Aujourd'hui" },
      { id: "monday", label: "Lundi matin" },
      { id: "review", label: "Après relecture" },
    ],
  },
];

export function QuestionFlowDemo() {
  const [choice, setChoice] = useState<Record<string, string[]> | undefined>(
    undefined,
  );

  useEffect(() => {
    if (choice === undefined) return;
    const id = setTimeout(() => setChoice(undefined), 2600);
    return () => clearTimeout(id);
  }, [choice]);

  return (
    <QuestionFlow
      key={choice === undefined ? "open" : "receipt"}
      steps={STEPS}
      choice={choice}
      onComplete={(answers) =>
        new Promise<void>((resolve) => {
          setTimeout(() => {
            setChoice(answers);
            resolve();
          }, 700);
        })
      }
    />
  );
}
