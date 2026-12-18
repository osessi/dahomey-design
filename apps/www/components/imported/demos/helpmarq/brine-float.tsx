"use client";

/**
 * Brine Float demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BrineFloat } from "@/registry/dahomey/helpmarq/brine-float";

export default function BrineFloatDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-4xl">
        <p className="mb-10 text-center font-mono text-xs tracking-widest text-muted-foreground">
          ns-ui / brine-float
        </p>
        <div className="mx-auto mb-10 max-w-xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground">
            Pricing that finds its own level
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            One shallow tank, three floats. Flip the billing period and feel
            every plan settle to a new depth, not just a new number.
          </p>
        </div>
        <BrineFloat />
        <p className="mt-10 text-center font-mono text-[11px] text-muted-foreground">
          Prices in USD. The tank does not care which one you pick.
        </p>
      </div>
    </main>
  );
}
