"use client";

/**
 * Tracking In demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TrackingIn } from "@/registry/dahomey/uibrik/tracking-in/tracking-in";

const lines = ["Every letter", "finds its place", "and settles in."];

export default function Preview() {
  return (
    <>
    <TrackingIn
      lines={lines}
      align="left"
      order="wave"
      spacing={1.3}
      duration={1.1}
      stagger={0.6}
      lineStagger={0.14}
      jitter={0.25}
    />
    </>
  );
}
