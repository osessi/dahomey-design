"use client";

/**
 * Text Decrypt demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { DecryptText } from "@/registry/dahomey/helpmarq/text-decrypt";

export default function DecryptTextDemo() {
  const [replayKey, setReplayKey] = useState(0);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / text-decrypt
      </p>
      <DecryptText
        replayKey={replayKey}
        text="ACCESS GRANTED"
        ambient={3200}
        className="text-4xl font-semibold tracking-tight sm:text-5xl"
      />
      <button
        onClick={() => setReplayKey((k) => k + 1)}
        className="rounded-sm border border-border px-4 py-2 font-mono text-xs text-muted-foreground transition-colors duration-150 hover:border-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        replay
      </button>
    </div>
  );
}
