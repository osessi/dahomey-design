"use client";

/**
 * Capstan Slip demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CapstanSlip } from "@/registry/dahomey/helpmarq/capstan-slip";

export default function CapstanSlipDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-md">
        <p className="mb-8 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ns-ui / capstan-slip — determinate progress
        </p>

        <section>
          <p className="mb-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            The capstan shaft turns at a constant rate — it never slips. The
            tape's own speed comes from the pinch roller's nip, and every so
            often that nip compresses and slips before catching back up.
          </p>

          <CapstanSlip label="ENCODING" />
        </section>
      </div>
    </main>
  );
}
