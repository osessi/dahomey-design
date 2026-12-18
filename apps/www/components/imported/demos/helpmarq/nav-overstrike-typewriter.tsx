"use client";

/**
 * Nav Overstrike Typewriter demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NavOverstrikeTypewriter } from "@/registry/dahomey/helpmarq/nav-overstrike-typewriter";

export default function NavOverstrikeTypewriterDemo() {
  return (
    <div className="min-h-screen bg-background">
      <NavOverstrikeTypewriter />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Overstrike Typewriter Nav
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          The ruled line beneath the links is struck several times per
          cell — real overstrike compositing, not a single glyph picked off
          a density ramp. The deepest stack sits under &ldquo;Work&rdquo;,
          the current page; the rest of the line quietly re-strikes itself
          as a carriage sweeps back and forth.
        </p>
      </main>
    </div>
  );
}
