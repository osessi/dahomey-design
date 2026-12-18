"use client";

/**
 * LCD Response Smear demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LcdResponseSmear } from "@/registry/dahomey/helpmarq/lcd-response-smear";

export default function LcdResponseSmearDemo() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <LcdResponseSmear />
      </div>
    </div>
  );
}
