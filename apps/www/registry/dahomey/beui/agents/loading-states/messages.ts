/**
 * beUI, agents/loading-states/messages.ts, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const loadingStatesMessages = {
  thinking: "Thinking…",
  churning: "Churning",
  inProgress: "{label}, in progress",
  reasoning: "Reasoning",
  phraseThinking: "Thinking",
  phraseReading: "Reading the context",
  phraseConnecting: "Connecting the details",
  phraseForming: "Forming a response",
};

export type LoadingStatesMessages = typeof loadingStatesMessages;
