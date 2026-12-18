"use client";

/**
 * AI Agent Context demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AiAgentContext } from "@/registry/dahomey/elements/ai-agent-context";

const DEMO_CONTEXT = {
  user: {
    name: "Hunter",
    role: "AI Software Engineer",
    company: "Lagune",
  },
  project: {
    name: "elements",
    framework: "Next.js 15",
    language: "TypeScript",
  },
  preferences: {
    style: "Concise, no emojis",
    packageManager: "Bun",
  },
};

export default function AiAgentContextDemo() {
  return (
    <AiAgentContext
      context={DEMO_CONTEXT}
      title="Session Context"
      className="w-full max-w-md"
    />
  );
}
