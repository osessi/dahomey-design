"use client";

/**
 * Layer Stack demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Image as ImageIcon, MousePointerClick, Sparkles, Square, Type } from "lucide-react";
import { demoImages } from "./_demo-kit";
import { LayerStack } from "@/registry/dahomey/glint/layer-stack";

const [photo] = demoImages(1, 300, 300);

const layers = [
  {
    label: "Effects",
    icon: <Sparkles />,
    content: (
      <div className="size-full" style={{ background: "radial-gradient(circle at 78% 22%, color-mix(in srgb, var(--brand-3) 45%, transparent), transparent 32%), radial-gradient(circle at 20% 90%, color-mix(in srgb, var(--brand-3) 30%, transparent), transparent 30%)" }} />
    ),
  },
  {
    label: "Button",
    icon: <MousePointerClick />,
    content: (
      <div className="flex size-full items-end p-4">
        <span className="rounded-full bg-brand-3/40 px-3.5 py-1.5 text-[11px] font-semibold text-foreground shadow-lg">Get started</span>
      </div>
    ),
  },
  {
    label: "Headline",
    icon: <Type />,
    content: (
      <div className="flex size-full flex-col gap-1.5 p-4">
        <span className="text-[10px] font-medium tracking-[0.2em] text-brand-3/25 uppercase">New</span>
        <span className="max-w-[9rem] text-lg leading-tight font-semibold text-background">Design at the speed of thought</span>
        <span className="mt-1 h-1.5 w-24 rounded-full bg-surface-1/30" />
        <span className="h-1.5 w-16 rounded-full bg-surface-1/20" />
      </div>
    ),
  },
  {
    label: "Image",
    icon: <ImageIcon />,
    content: (
      <div className="flex size-full items-center justify-end p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" className="h-full w-[42%] rounded-xl object-cover shadow-2xl" />
      </div>
    ),
  },
  {
    label: "Background",
    icon: <Square />,
    content: <div className="size-full bg-gradient-to-br from-brand-2/80 via-brand-2/70 to-foreground/80" />,
  },
];

export default function Demo(p: Record<string, unknown>) {
  return <LayerStack layers={layers} {...p} />;
}
