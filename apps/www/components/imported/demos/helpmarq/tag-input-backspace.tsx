"use client";

/**
 * Tag Input Backspace demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LooseThread } from "@/registry/dahomey/helpmarq/tag-input-backspace";

export default function LooseThreadDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / tag-input-backspace — backspace arms, it doesn&apos;t delete
      </p>
      <LooseThread
        className="max-w-md"
        label="Topics"
        defaultValue={["design-systems", "accessibility", "react", "tokens", "motion"]}
        max={8}
      />
    </div>
  );
}
