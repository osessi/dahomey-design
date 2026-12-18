"use client";

/**
 * AI Prompt Diff demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  AiPromptDiff,
  AiPromptDiffContent,
  AiPromptDiffCopyButton,
  AiPromptDiffHeader,
  AiPromptDiffViewToggle,
} from "@/registry/dahomey/elements/ai-prompt-diff";

const beforePrompt = `You are a helpful assistant.
Answer questions concisely.
Be friendly and professional.`;

const afterPrompt = `You are a senior software engineer assistant.
Answer questions with code examples when relevant.
Be friendly, professional, and thorough.
Always explain your reasoning.`;

export default function AiPromptDiffDemo() {
  return (
    <AiPromptDiff
      before={beforePrompt}
      after={afterPrompt}
      className="w-full max-w-2xl"
    >
      <AiPromptDiffHeader title="Prompt Changes" />
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <AiPromptDiffViewToggle />
        <AiPromptDiffCopyButton variant="after" />
      </div>
      <AiPromptDiffContent />
    </AiPromptDiff>
  );
}
