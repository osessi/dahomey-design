"use client";

/**
 * Reorder List demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Bug, Gauge, Palette, Rocket, Search } from "lucide-react";
import type { ReactNode } from "react";
import { ReorderList, type ReorderItem } from "@/registry/dahomey/glint/reorder-list";

const dot = (icon: ReactNode, tone: string) => (
  <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}>{icon}</span>
);

const ITEMS: ReorderItem[] = [
  { id: "perf", label: "Speed up the dashboard", description: "Cut first load under 1s", leading: dot(<Gauge className="size-4" />, "bg-primary/15 text-primary") },
  { id: "bug", label: "Fix the export bug", description: "CSV drops the last row", leading: dot(<Bug className="size-4" />, "bg-destructive/15 text-destructive") },
  { id: "theme", label: "Ship dark mode", description: "Tokens are ready", leading: dot(<Palette className="size-4" />, "bg-brand-2/15 text-brand-2") },
  { id: "search", label: "Better search", description: "Fuzzy match and filters", leading: dot(<Search className="size-4" />, "bg-primary/15 text-primary") },
  { id: "launch", label: "Launch page", description: "Copy and screenshots", leading: dot(<Rocket className="size-4" />, "bg-brand-3/15 text-brand-3") },
];

export default function Demo(p: Record<string, unknown>) {
  return (
    <div className="w-[22rem] max-w-full rounded-2xl border border-border bg-background p-4 shadow-xl">
      <p className="mb-1 text-sm font-semibold text-foreground">This sprint</p>
      <p className="mb-3 text-xs text-muted-foreground">Drag by the handle, or focus it and use ↑ ↓.</p>
      <ReorderList {...p} label="Sprint priorities" defaultItems={ITEMS} />
    </div>
  );
}
