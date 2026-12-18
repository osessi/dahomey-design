"use client";

/**
 * Confidence, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  ConfidenceMarker,
  type ConfidenceClaim,
} from "../elements/confidence-marker";

const CLAIMS: readonly ConfidenceClaim[] = [
  {
    id: "1",
    text: "Depuis la version 0.14, la zone de saisie gère son brouillon.",
    confidence: "grounded",
    basis: "migration-0.14.md",
  },
  {
    id: "2",
    text: "La plupart des applications n'auront plus besoin de l'effet de réhydratation.",
    confidence: "inferred",
    basis: "d'après la nouvelle API",
  },
  {
    id: "3",
    text: "Le retirer devrait éviter un rendu à chaque changement de fil.",
    confidence: "uncertain",
    basis: "non mesuré",
  },
];

export function ConfidenceMarkerDemo() {
  const [hoveredId, setHoveredId] = useState("");

  return (
    <ConfidenceMarker
      claims={CLAIMS}
      hoveredId={hoveredId}
      onHover={setHoveredId}
    />
  );
}
