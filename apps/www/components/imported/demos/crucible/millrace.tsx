"use client";

/**
 * Millrace demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Millrace } from "@/registry/dahomey/crucible/millrace";

const STAGES = [
  {
    title: "Faster search",
    body: "Results now stream in as you type, with fuzzy matching across titles, tags, and file contents.",
  },
  {
    title: "Shared views",
    body: "Save a filtered view and share it with the whole workspace. Everyone sees the same board, live.",
  },
  {
    title: "Offline mode",
    body: "Edits queue locally and sync the moment you reconnect, with conflicts resolved field by field.",
  },
  {
    title: "New permissions",
    body: "Granular roles replace the old admin toggle. Grant access per project, per environment, or per key.",
  },
  {
    title: "Audit log",
    body: "Every change is recorded with who, what, and when — exportable or streamed wherever you need it.",
  },
];

export default function MillraceDemo() {
  const scrollerRef = React.useRef<HTMLDivElement>(null);

  return (
    <div
      ref={scrollerRef}
      className="relative isolate h-[420px] w-full overflow-y-auto overflow-x-hidden rounded-xl bg-surface-1"
    >
      <div className="sticky top-0 z-10 flex flex-col justify-center gap-6 border-b border-foreground/10 bg-surface-1/80 py-6 ">
        <Millrace scroller={scrollerRef} direction="left">
          Scroll Down Fast
        </Millrace>
        <Millrace scroller={scrollerRef} direction="right" baseVelocity={28}>
          Speed Fills The Type
        </Millrace>
      </div>
      <div className="space-y-16 px-8 py-12">
        <p className="text-sm text-muted-foreground">
          Scroll — the marquee accelerates and skews with your velocity, then settles back to
          outline type when you stop.
        </p>
        {STAGES.map((stage) => (
          <section key={stage.title}>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">{stage.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/60">{stage.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
