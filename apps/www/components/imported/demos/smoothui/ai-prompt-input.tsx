"use client";

/**
 * Ai Prompt Input demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { AIState } from "@/registry/dahomey/smoothui/ai-core";
import AIPromptInput, {
  type AIPromptAttachment,
} from "@/registry/dahomey/smoothui/ai-prompt-input";
import { useState } from "react";

const SAMPLE_ATTACHMENTS: AIPromptAttachment[] = [
  { id: "1", name: "sales-velocity.csv", size: 24_600 },
  { id: "2", name: "onboarding-sop.pdf", size: 1_248_000 },
];

const STREAM_MS = 2600;

const Example = () => {
  const [state, setState] = useState<AIState>("idle");
  const [attachments, setAttachments] =
    useState<AIPromptAttachment[]>(SAMPLE_ATTACHMENTS);
  const [lastSent, setLastSent] = useState<string | null>(null);

  const handleSubmit = (value: string) => {
    setLastSent(value);
    setState("streaming");
    // Stand-in for a real request so the stop control is reachable.
    setTimeout(() => setState("done"), STREAM_MS);
  };

  return (
    <div className="mx-auto w-full max-w-xl px-4">
      <AIPromptInput
        attachments={attachments}
        maxLength={280}
        onAttach={() => setAttachments(SAMPLE_ATTACHMENTS)}
        onRemoveAttachment={(id) =>
          setAttachments((current) => current.filter((a) => a.id !== id))
        }
        onStop={() => setState("idle")}
        onSubmit={handleSubmit}
        state={state}
      />

      <p className="sr-only" role="status">
        {lastSent ? `Sent: “${lastSent}”` : null}
      </p>
    </div>
  );
};

export default Example;
