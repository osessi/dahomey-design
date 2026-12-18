"use client";

/**
 * Map, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  MapAnswer,
  type MapPin,
} from "../elements/map-answer";

const PINS: readonly MapPin[] = [
  { id: "a", label: "Gare lagunaire", detail: "départ", x: 22, y: 68 },
  { id: "b", label: "Jardin des palmiers", detail: "8 min", x: 48, y: 44 },
  { id: "c", label: "Marché des artisans", detail: "14 min", x: 74, y: 26 },
];

export function MapAnswerDemo() {
  const [activeId, setActiveId] = useState("b");

  return (
    <MapAnswer pins={PINS} activeId={activeId} route onSelect={setActiveId} />
  );
}
