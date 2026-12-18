"use client";

/**
 * Pennant demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import {
  Consent,
  Pennant,
  type ConsentHandle,
  type ConsentPreferences,
  type PennantHandle,
} from "@/registry/dahomey/crucible/pennant";

const ACTION =
  "inline-flex h-8 items-center rounded-lg bg-foreground/[0.06] px-3 text-xs font-medium text-foreground/80 ring-1 ring-inset ring-foreground/[0.08] transition-colors hover:bg-foreground/[0.1] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export default function PennantDemo() {
  const bar = React.useRef<PennantHandle>(null);
  const consent = React.useRef<ConsentHandle>(null);
  const [choice, setChoice] = React.useState<ConsentPreferences | null>(null);

  const summary = choice
    ? (["analytics", "marketing", "preferences"] as const).filter((k) => choice[k]).join(", ") || "necessary only"
    : null;

  return (
    <div className="relative isolate flex h-[600px] w-full flex-col overflow-hidden rounded-xl bg-surface-1">
      {/* Mock page frame: the bar sits at the very top, the consent card pins inside. */}
      <Pennant ref={bar} className="relative z-20" />

      <div className="relative z-10 flex items-center justify-between border-b border-foreground/[0.06] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span aria-hidden className="size-5 rounded-md bg-gradient-to-br from-foreground/80 to-foreground/30" />
          <span className="text-sm font-semibold tracking-tight text-foreground">Lagune</span>
        </div>
        <div aria-hidden className="hidden gap-5 sm:flex">
          {[48, 56, 40].map((w) => (
            <span key={w} className="h-2 rounded-full bg-foreground/10" style={{ width: w }} />
          ))}
        </div>
        <span aria-hidden className="h-7 w-20 rounded-lg bg-foreground/[0.06]" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 px-6 pb-28 text-center sm:pb-6">
        <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Dismiss, then reopen.</p>
        <p className="max-w-sm text-sm text-foreground/50">
          Close the bar, choose your cookies, then bring either one back.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={ACTION} onClick={() => bar.current?.show()}>
            Show banner again
          </button>
          <button type="button" className={ACTION} onClick={() => consent.current?.open()}>
            Reopen consent
          </button>
        </div>
        <p className="h-4 text-xs tabular-nums text-foreground/35" aria-hidden>
          {summary ? `Saved: ${summary}` : ""}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-foreground/[0.06] px-5 py-3 text-xs text-foreground/35">
        <span>© 2026 Lagune</span>
        <button
          type="button"
          onClick={() => consent.current?.open()}
          className="rounded underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Cookie settings
        </button>
      </div>

      <Consent
        ref={consent}
        strategy="absolute"
        policyHref="#"
        onDecision={(p) => {
          setChoice(p);
          return new Promise<void>((r) => window.setTimeout(r, 500));
        }}
      />
    </div>
  );
}
