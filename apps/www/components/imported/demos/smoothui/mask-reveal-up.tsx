"use client";

/**
 * Mask Reveal Up demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import MaskRevealUp from "@/registry/dahomey/smoothui/mask-reveal-up";

const MaskRevealUpDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-6 text-center">
    <MaskRevealUp className="font-bold text-4xl tracking-tight">
      {"Designed for\nthe planet."}
    </MaskRevealUp>
    <MaskRevealUp
      className="text-lg text-muted-foreground"
      delay={300}
      lines={["Per-line masked reveal.", "Apple section transitions."]}
    />
  </div>
);

export default MaskRevealUpDemo;
