"use client";

/**
 * Equalizer bars demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState, type ReactNode } from "react"
import { EqualizerBars } from "@/registry/dahomey/caliperui/equalizer-bars"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const TRACKS = [
  { title: "Low Tide", artist: "Lagune Quartet", time: "3:41" },
  { title: "Morning Market", artist: "Ifè Trio", time: "4:02" },
  { title: "Night Ferry", artist: "Lagune Quartet", time: "2:58" },
  { title: "Red Earth", artist: "Abomey Strings", time: "3:17" },
];

export function EqualizerBarsDemo() {
  const [playing, setPlaying] = useState<{ index: number; on: boolean }>({ index: 1, on: true });
  return (
    <Panel title="Late swims" context="Press a track to play it, again to pause.">
      <ol className="grid">
        {TRACKS.map((track, index) => {
          const current = playing.index === index;
          return (
            <li key={track.title}>
              <button
                type="button"
                aria-pressed={current && playing.on}
                className="flex w-full items-center gap-3 rounded-(--cl-radius-control) px-2 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setPlaying(current ? { index, on: !playing.on } : { index, on: true })}
              >
                <span className="grid w-5 place-items-center tabular-nums text-muted-foreground">{current ? <EqualizerBars playing={playing.on} label="" /> : index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-medium ${current ? "text-(--cl-accent-text)" : ""}`}>{track.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{track.artist}</span>
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">{track.time}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

export default EqualizerBarsDemo;
