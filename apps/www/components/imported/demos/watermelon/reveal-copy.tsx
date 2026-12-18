"use client";

/**
 * Reveal Copy (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RevealAndCopy } from "@/registry/dahomey/watermelon/reveal-copy";

function RevealCopyDemo() {
  return (
    <RevealAndCopy cardNumber="1234 5678 9012 3456" hiddenIndexes={[1, 2]} />
  );
}

export default RevealCopyDemo;
