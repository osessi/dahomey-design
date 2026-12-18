"use client";

/**
 * Testimonial Wall Reflow demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TestimonialWallReflow } from "@/registry/dahomey/helpmarq/testimonial-wall-reflow";

export default function TestimonialWallReflowDemo() {
  return (
    <main className="flex min-h-screen items-start justify-center bg-background p-6">
      <div className="w-full max-w-4xl">
        <p className="mb-5 font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / testimonial-wall-reflow
        </p>
        {/* click "read more" on any card — the rest of the wall re-packs
            around it, only the cards that actually move animate */}
        <TestimonialWallReflow />
      </div>
    </main>
  );
}
