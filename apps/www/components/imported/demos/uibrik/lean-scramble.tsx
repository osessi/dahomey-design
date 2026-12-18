"use client";

/**
 * Lean and Scramble demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LeanScramble } from "@/registry/dahomey/uibrik/lean-scramble/lean-scramble";

export default function Preview() {
  return (
    <>
    <LeanScramble
      play={0}
      text="Lean into every word"
      lean={10}
      duration={0.45}
      wordStagger={0.08}
      tick={40}
    />
    </>
  );
}
