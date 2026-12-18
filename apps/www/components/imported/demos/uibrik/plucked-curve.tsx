"use client";

/**
 * Plucked Curve demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PluckedCurve } from "@/registry/dahomey/uibrik/plucked-curve/plucked-curve";

export default function Preview() {
  return (
    <>
    <PluckedCurve
      play={0}
      text="carried along a gentle curve"
      rest={10}
      pluck={26}
      duration={1.4}
    />
    </>
  );
}
