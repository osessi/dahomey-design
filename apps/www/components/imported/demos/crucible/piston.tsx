"use client";

/**
 * Piston demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Piston } from "@/registry/dahomey/crucible/piston";

const LABEL = "text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function resolveAfterDelay() {
  await wait(1200);
}

async function rejectAfterDelay() {
  await wait(1200);
  throw new Error("Request failed");
}

export default function PistonDemo() {
  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex flex-col items-center gap-10">
        <div className="flex flex-wrap items-end justify-center gap-10">
          <div className="flex flex-col items-center gap-3">
            <Piston onClick={resolveAfterDelay}>Save changes</Piston>
            <span className={LABEL}>Resolves</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Piston onClick={rejectAfterDelay} contractToCircle>
              Send request
            </Piston>
            <span className={LABEL}>Rejects · contract to circle</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Click to submit — the left one succeeds, the right one fails and offers a retry.
        </p>
      </div>
    </div>
  );
}
