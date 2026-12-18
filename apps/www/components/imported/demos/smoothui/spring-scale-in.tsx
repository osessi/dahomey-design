"use client";

/**
 * Spring Scale In demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SpringScaleIn from "@/registry/dahomey/smoothui/spring-scale-in";

export default function SpringScaleInDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <SpringScaleIn className="font-allo-display font-semibold text-4xl tracking-tight sm:text-5xl">
        Nothing stands still.
      </SpringScaleIn>
    </div>
  );
}
