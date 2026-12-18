"use client";

/**
 * Split-Flap Display (Motion), from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import SplitFlap, { SplitFlapProps } from "../motion/split-flap";

export default function SplitFlapMotionDemo(props: SplitFlapProps) {
  return (
    <div className="w-full flex items-center justify-center p-4 sm:p-8 min-h-[460px] bg-background/50">
      <SplitFlap {...props} />
    </div>
  );
}
