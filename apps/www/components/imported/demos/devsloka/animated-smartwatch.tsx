"use client";

/**
 * Animated Smartwatch demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AnimatedSmartwatch } from "@/registry/dahomey/devsloka/ui/animated-smartwatch";

export default function AnimatedSmartwatchDemo() {
  return (
    <div className="w-full bg-background text-foreground">
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Always on time</h2>
        <p className="mt-2 text-muted-foreground">
          Scroll down. The watch settles into place and shows the current time in your locale.
        </p>
      </div>

      <AnimatedSmartwatch color="midnight" size={200} />

      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-muted-foreground">
          Pass any content as children to replace the built-in clock face.
        </p>
      </div>
    </div>
  );
}
