"use client";

/**
 * Per Character Rise demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PerCharacterRise from "@/registry/dahomey/smoothui/per-character-rise";

export default function PerCharacterRiseDemo() {
  return (
    <div className="grid min-h-56 w-full place-items-center px-4 text-center">
      <PerCharacterRise className="font-allo-display font-semibold text-5xl tracking-tight">
        Type in flight.
      </PerCharacterRise>
    </div>
  );
}
