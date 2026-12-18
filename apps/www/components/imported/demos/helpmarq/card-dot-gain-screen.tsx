"use client";

/**
 * Card Dot Gain Screen demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CardDotGainScreen } from "@/registry/dahomey/helpmarq/card-dot-gain-screen";

export default function CardDotGainScreenDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">ns-ui / card-dot-gain-screen</p>

      <CardDotGainScreen />

      <p className="max-w-md text-center text-xs text-muted-foreground">
        The screen runs the full plate — highlight to shadow — behind the copy; watch the bottom-right
        corner over a few seconds as the dots swell, bridge and plug solid, then ease back.
      </p>
    </div>
  );
}
