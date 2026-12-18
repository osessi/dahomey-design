"use client";

/**
 * Regenerate with, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  RegenerateMenu,
  type RegenerateOption,
} from "../elements/regenerate-menu";

const OPTIONS: readonly RegenerateOption[] = [
  { id: "opus", label: "Réessayer avec le modèle Grand", detail: "plus lent" },
  { id: "sonnet", label: "Réessayer avec le modèle Moyen", detail: "équilibré" },
  { id: "haiku", label: "Réessayer avec le modèle Léger", detail: "le plus rapide" },
];

export function RegenerateMenuDemo() {
  const [open, setOpen] = useState(true);

  return (
    <RegenerateMenu
      options={OPTIONS}
      open={open}
      currentId="sonnet"
      onOpenChange={setOpen}
      onPick={() => setOpen(false)}
    />
  );
}
