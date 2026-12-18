"use client";

/**
 * Top Down Letters demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import TopDownLetters from "@/registry/dahomey/smoothui/top-down-letters";

const TopDownLettersDemo = () => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-6 text-center">
    <TopDownLetters className="font-bold text-5xl tracking-tight">
      Create.
    </TopDownLetters>
    <TopDownLetters className="font-semibold text-3xl" delay={600}>
      Ship.
    </TopDownLetters>
  </div>
);

export default TopDownLettersDemo;
