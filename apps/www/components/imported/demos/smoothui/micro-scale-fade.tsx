"use client";

/**
 * Micro Scale Fade demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import MicroScaleFade from "@/registry/dahomey/smoothui/micro-scale-fade";

export default function MicroScaleFadeDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <MicroScaleFade className="font-allo-display font-semibold text-5xl tracking-tight">
        A quiet detail.
      </MicroScaleFade>
    </div>
  );
}
