"use client";

/**
 * Draggable Avatar demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Mic, PhoneOff, Video } from "lucide-react";
import { demoImages } from "./_demo-kit";
import { DraggableAvatar } from "@/registry/dahomey/glint/draggable-avatar";

const scene = demoImages(40, 1200, 800)[28];
const me = demoImages(12, 200, 200)[3];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="relative h-[24rem] w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-muted shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={scene} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 via-transparent to-foreground/60" />

      <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-foreground/40 px-3 py-1.5 text-xs font-medium text-background backdrop-blur-md">
        <span className="size-2 animate-pulse rounded-full bg-destructive" />
        Lena Hartmann · 12:48
      </div>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground/40 p-2 backdrop-blur-md">
        {[
          { label: "Mute", Icon: Mic, cls: "bg-surface-1/15 hover:bg-surface-1/25" },
          { label: "Stop video", Icon: Video, cls: "bg-surface-1/15 hover:bg-surface-1/25" },
          { label: "End call", Icon: PhoneOff, cls: "bg-destructive hover:bg-destructive" },
        ].map(({ label, Icon, cls }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            className={`grid size-10 place-items-center rounded-full text-background transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background ${cls}`}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        ))}
      </div>

      <DraggableAvatar key={String(p.corner)} src={me} {...p} />
    </div>
  );
}
