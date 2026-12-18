"use client";

/**
 * Grid Magnetic Lattice demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WarpLattice } from "@/registry/dahomey/helpmarq/grid-magnetic-lattice";

export default function WarpLatticeDemo() {
  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-6 py-20">
        <header className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            ns-ui / grid-magnetic-lattice
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            The grid is the medium
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Hairline lattice and card grid share one displacement field. Move
            the cursor — the sheet bends toward it, and the cards ride the bent
            lattice instead of floating over it. Flick fast and watch the sheet
            relax behind you.
          </p>
        </header>

        <WarpLattice className="min-h-[520px] rounded-md border border-border" />

        <footer className="flex items-center gap-4">
          <button
            type="button"
            className="rounded-sm border border-border bg-surface-1 px-4 py-2 text-sm text-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Browse components
          </button>
          <span className="font-mono text-xs text-muted-foreground">
            one field · one loop · zero deps
          </span>
        </footer>
      </section>
    </main>
  );
}
