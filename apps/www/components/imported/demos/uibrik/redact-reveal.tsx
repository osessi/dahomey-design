"use client";

/**
 * Redact and Reveal demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RedactReveal } from "@/registry/dahomey/uibrik/redact-reveal/redact-reveal";

const lines = ["The plan is still on", "Meet me after the rain tonight", "Burn this note"];

export default function Preview() {
  return (
    <>
    <RedactReveal
      play={0}
      lines={lines}
      sweep={300}
      stagger={40}
      move={420}
    />
    </>
  );
}
