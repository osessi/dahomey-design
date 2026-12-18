"use client";

/**
 * Balloon Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BalloonButton } from "@/registry/dahomey/uibrik/balloon-button/balloon-button";

export default function Preview() {
  return (
    <>
    <BalloonButton
      label="Balloon Button"
      color="var(--foreground)"
      radius={18}
      puff={0.7}
      creaseSpacing={14}
      creaseDepth={0.4}
      bounce={0.2}
      onClick={(event) => {}}
    />
    </>
  );
}
