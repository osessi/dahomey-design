"use client";

/**
 * Fade In Left to Right demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FadeLeftToRight } from "@/registry/dahomey/uibrik/fade-left-to-right/fade-left-to-right";

export default function Preview() {
  return (
    <>
    <FadeLeftToRight
      play={0}
      text="Revealed with a soft edge"
      duration={0.9}
      softness={30}
    />
    </>
  );
}
