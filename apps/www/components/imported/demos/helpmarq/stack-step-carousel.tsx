"use client";

/**
 * Stack Step Carousel demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StackStepCarousel } from "@/registry/dahomey/helpmarq/stack-step-carousel";

// The carrier turns on its own, unattended; ordinary DOM copy sits over it
// behind a scrim so it stays legible regardless of what the ring below is
// doing at any given moment.
export default function StackStepCarouselDemo() {
  return (
    <main className="h-screen w-full overflow-hidden bg-background">
      <StackStepCarousel>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-background/80 px-7 py-6 backdrop-blur-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              ns-ui / stack-step-carousel
            </p>
            <p className="max-w-sm text-sm text-foreground sm:text-base">
              Blanks ride the carrier past a fixed source, each pass stepping
              a mirror's reflectance up another notch.
            </p>
          </div>
          <a
            href="#docs"
            className="pointer-events-auto mt-1 inline-flex w-fit items-center justify-center rounded-sm bg-primary px-5 py-2.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View docs
          </a>
        </div>
      </StackStepCarousel>
    </main>
  );
}
