"use client";

/**
 * Research report, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ResearchReport,
  type ReportSection,
} from "../elements/research-report";
import { useStoryPhases } from "./hooks/use-demo";

export const HEADINGS = [
  "Ce qui change en 0.14",
  "Qui est concerné",
  "Comment migrer",
  "Questions ouvertes",
] as const;

export const PREVIEWS = [
  "Les brouillons passent de l'état parent à un emplacement par fil, géré par la zone de saisie.",
  "Qui recopie le brouillon dans son propre useState lit une valeur qui ne change plus.",
  "Remplacez la copie par useDraft(threadId) et supprimez l'effet de réhydratation.",
] as const;

const PHASES = [1100, 1100, 1100, 0] as const;

export function ResearchReportDemo() {
  const { phase } = useStoryPhases(PHASES);

  const sections: ReportSection[] = HEADINGS.map((heading, i) => ({
    id: heading,
    heading,
    state: i < phase ? "done" : i === phase ? "writing" : "pending",
    sources: i < phase ? 4 - i : 0,
    ...(i < phase && PREVIEWS[i] ? { preview: PREVIEWS[i] } : {}),
  }));

  return (
    <ResearchReport
      title="Qui gère le brouillon en 0.14"
      sections={sections}
      sourcesRead={9 + phase * 3}
    />
  );
}
