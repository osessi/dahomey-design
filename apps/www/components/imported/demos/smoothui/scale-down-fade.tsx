"use client";

/**
 * Scale Down Fade demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ScaleDownFade from "@/registry/dahomey/smoothui/scale-down-fade";

const ScaleDownFadeDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 text-center">
    <ScaleDownFade className="font-bold text-4xl tracking-tight">
      Polished.
    </ScaleDownFade>
    <ScaleDownFade className="text-lg text-muted-foreground" delay={300}>
      Subtle premium settle-in.
    </ScaleDownFade>
  </div>
);

export default ScaleDownFadeDemo;
