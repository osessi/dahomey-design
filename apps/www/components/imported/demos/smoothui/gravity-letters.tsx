"use client";

/**
 * Gravity Letters demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import GravityLetters from "@/registry/dahomey/smoothui/gravity-letters";

export default function GravityLettersDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8 px-4 py-8">
      <GravityLetters
        className="h-40 w-full max-w-xl font-bold text-5xl text-foreground"
        text="Gravity Letters"
        trigger="hover"
      />
    </div>
  );
}
