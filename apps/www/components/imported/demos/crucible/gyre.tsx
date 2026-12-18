"use client";

/**
 * Gyre demo, from Crucible (https://crucibleui.com).
 * Copyright (c) 2026 Crucible (crucibleui.com). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { Gyre, type GyreHandle } from "@/registry/dahomey/crucible/gyre";

export default function GyreDemo() {
  const badge = React.useRef<GyreHandle>(null);
  const wave = React.useRef<GyreHandle>(null);

  return (
    <div className="relative isolate flex h-full min-h-[360px] w-full items-center justify-center overflow-hidden rounded-xl bg-surface-1">
      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center gap-6 px-6 py-10">
        <div className="flex w-full flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
          <div className="relative w-44 shrink-0 sm:w-52">
            <Gyre
              ref={badge}
              preset="circle"
              text="crafted • shipped • iterated"
              speed={45}
              fontSize={34}
              tracking={0.14}
              className="font-semibold uppercase text-foreground"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-[26%] flex items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.03]"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-muted-foreground">
                <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <div className="w-full max-w-md">
            <Gyre
              ref={wave}
              preset="wave"
              text="Scroll or drag the text"
              scrollReactive="direction"
              showPath
              speed={70}
              className="font-medium text-foreground/80"
            />
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-muted-foreground">Scroll or drag the text. Arrow keys fling it.</p>
          <button
            type="button"
            onClick={() => {
              badge.current?.replay();
              wave.current?.replay();
            }}
            className="rounded-md border border-foreground/10 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground/80"
          >
            Replay intro
          </button>
        </div>
      </div>
    </div>
  );
}
