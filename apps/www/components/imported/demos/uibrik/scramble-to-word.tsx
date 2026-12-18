"use client";

/**
 * Scramble to Word demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScrambleToWord } from "@/registry/dahomey/uibrik/scramble-to-word/scramble-to-word";

export default function Preview() {
  return (
    <>
    <ScrambleToWord
      play={0}
      words={["BOARDING", "GATE 21", "ON TIME", "DEPARTED"]}
      cells={8}
      tick={40}
      lead={6}
      step={2}
    />
    </>
  );
}
