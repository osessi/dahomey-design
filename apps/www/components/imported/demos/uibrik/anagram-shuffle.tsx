"use client";

/**
 * Anagram Shuffle demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AnagramShuffle } from "@/registry/dahomey/uibrik/anagram-shuffle/anagram-shuffle";

export default function Preview() {
  return (
    <>
    <AnagramShuffle
      play={0}
      words={["LISTEN", "SILENT", "ENLIST", "TINSEL"]}
      duration={0.45}
    />
    </>
  );
}
