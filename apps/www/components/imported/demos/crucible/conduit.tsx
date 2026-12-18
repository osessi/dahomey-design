"use client";

/**
 * Conduit demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "@/lib/utils";
import { Conduit } from "@/registry/dahomey/crucible/conduit";

function Node({
  nodeRef,
  label,
  className,
}: {
  nodeRef: React.RefObject<HTMLDivElement | null>;
  label: string;
  className?: string;
}) {
  return (
    <div
      ref={nodeRef}
      className={cn(
        // relative z-10 lifts nodes above the Conduit SVG overlay (a later
        // sibling), so slugs pour in beneath the node instead of drawing the
        // beam head and arrival flash over its label.
        "relative z-10 flex h-12 w-12 items-center justify-center rounded-lg border border-foreground/15 bg-surface-2 text-xs font-medium text-foreground/70 shadow-lg",
        className
      )}
    >
      {label}
    </div>
  );
}

export default function ConduitDemo() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const webRef = React.useRef<HTMLDivElement>(null);
  const apiRef = React.useRef<HTMLDivElement>(null);
  const cronRef = React.useRef<HTMLDivElement>(null);
  const hubRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full flex-col items-center justify-center gap-10 overflow-hidden rounded-xl bg-surface-1">
      <div
        ref={containerRef}
        className="relative z-10 flex w-full max-w-md items-center justify-between px-8"
      >
        <div className="flex flex-col gap-10">
          <Node nodeRef={webRef} label="Web" />
          <Node nodeRef={apiRef} label="API" />
          <Node nodeRef={cronRef} label="Cron" />
        </div>
        <Node nodeRef={hubRef} label="Hub" className="h-16 w-16 text-sm text-foreground" />

        <Conduit
          containerRef={containerRef}
          fromRef={webRef}
          toRef={hubRef}
          curvature={-40}
          duration={2.4}
        />
        <Conduit
          containerRef={containerRef}
          fromRef={apiRef}
          toRef={hubRef}
          curvature={0}
          duration={2.8}
          delay={0.4}
        />
        <Conduit
          containerRef={containerRef}
          fromRef={cronRef}
          toRef={hubRef}
          curvature={40}
          duration={2.2}
          delay={0.8}
          reverse
        />
      </div>
      <p className="relative z-10 text-sm text-muted-foreground">
        Three sources, one hub — watch the pulses ride the beams.
      </p>
    </div>
  );
}
