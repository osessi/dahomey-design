"use client";

/**
 * Ripple to Still demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RippleToStill } from "@/registry/dahomey/uibrik/ripple-to-still/ripple-to-still";

export default function Preview() {
  return (
    <>
    <RippleToStill
      play={0}
      text="Still water"
      duration={1.4}
      strength={16}
    />
    </>
  );
}
