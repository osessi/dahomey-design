"use client";

/**
 * Line-by-line Rise demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LineRise } from "@/registry/dahomey/uibrik/line-rise/line-rise";

const text = "Good interfaces reveal themselves one line at a time.";

export default function Preview() {
  return (
    <>
    <LineRise
      play={0}
      text={text}
      duration={0.45}
      stagger={0.08}
    />
    </>
  );
}
