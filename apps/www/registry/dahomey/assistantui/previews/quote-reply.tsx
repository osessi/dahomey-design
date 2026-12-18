"use client";

/**
 * Quote reply, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  QuoteReply,
  type QuoteAction,
} from "../elements/quote-reply";
import { useStoryPhases } from "./hooks/use-demo";

const ACTIONS: readonly QuoteAction[] = [
  { key: "quote", label: "Citer", icon: "quote" },
  { key: "explain", label: "Expliquer", icon: "explain" },
  { key: "rewrite", label: "Reformuler", icon: "rewrite" },
];

const SELECTION = "le convertisseur ignore les parties sans texte";
const PHASES = [1400, 0] as const;

export function QuoteReplyDemo() {
  const { phase, takeOver } = useStoryPhases(PHASES);
  const [quoted, setQuoted] = useState("");

  return (
    <QuoteReply
      before="La régression vient de ce que "
      selection={SELECTION}
      after=" : un tour vide de l'assistant n'atteint donc jamais le fil."
      actions={ACTIONS}
      toolbarVisible={phase >= 1 && quoted === ""}
      quoted={quoted}
      onAction={() => {
        takeOver();
        setQuoted(SELECTION);
      }}
    />
  );
}
