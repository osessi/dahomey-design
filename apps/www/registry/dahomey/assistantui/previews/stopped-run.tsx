"use client";

/**
 * Stopped run, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StoppedRun } from "../elements/stopped-run";
import { useWordStream } from "./hooks/use-demo";

const TEXT =
  "La zone de saisie lit le brouillon dans l'emplacement de chaque fil, donc changer de fil en pleine saisie ne";

export function StoppedRunDemo() {
  const { words, count } = useWordStream(TEXT, { interval: 90 });

  return <StoppedRun words={words.slice(0, count)} reason="arrêté par vous" />;
}
