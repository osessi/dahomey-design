"use client";

/**
 * Checkpoints, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  CheckpointHistory,
  type Checkpoint,
} from "../elements/checkpoint-history";

export const CHECKPOINTS: readonly Checkpoint[] = [
  { id: "1", label: "Avant la modification du convertisseur", at: "09:41", files: 0 },
  { id: "2", label: "Convertisseur protégé", at: "09:58", files: 2 },
  { id: "3", label: "Tests ajoutés", at: "10:12", files: 4 },
  { id: "4", label: "Passe de mise en forme", at: "10:20", files: 31 },
];

export function CheckpointHistoryDemo() {
  const [currentId, setCurrentId] = useState("3");

  return (
    <CheckpointHistory
      checkpoints={CHECKPOINTS}
      currentId={currentId}
      onRestore={setCurrentId}
    />
  );
}
