"use client";

/**
 * Piano, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Piano } from "../piano";

export default function PianoDemo() {
  return (
    <div className="w-full min-h-[440px] p-6 sm:p-12 flex flex-col items-center justify-center bg-muted/40 rounded-xl">
      <Piano />
    </div>
  );
}
