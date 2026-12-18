"use client";

/**
 * Marquee select demo, from Caliper UI (https://caliperui.site).
 * Copyright (c) 2026 Caliper UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type ReactNode } from "react"
import { MarqueeSelect, type MarqueeItem } from "@/registry/dahomey/caliperui/marquee-select"

function Panel({ action, className = "max-w-md", children }: { title?: ReactNode; context?: ReactNode; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`grid w-full min-w-0 gap-5 rounded-xl border border-border bg-(--cl-surface) p-5 sm:p-6 [&>*]:max-w-full ${className}`} data-demo-card="">
      {action}
      {children}
    </div>
  );
}

const photos: MarqueeItem[] = [
  ["ganvie-lac", "Ganvié lake"],
  ["cotonou-plage", "Cotonou beach"],
  ["ganvie-mangrove", "Mangrove"],
  ["ganvie-pirogue", "Pirogue"],
  ["ouidah-tata", "Ouidah"],
  ["kente-palmier", "Palm tree"],
  ["abomey-bougainvillier", "Abomey"],
  ["cotonou-fleurs", "Flowers, Cotonou"],
].map(([file, label], i) => ({
  id: `photo-${i}`,
  label,
  content: (
    <figure className="grid gap-1.5 p-1.5">
      <img src={`/demo-media/photos/${file}.webp`} alt="" draggable={false} className="aspect-[4/3] w-full rounded-[8px] object-cover" />
      <figcaption className="truncate px-0.5 text-xs text-muted-foreground">{label}</figcaption>
    </figure>
  ),
}));

export function MarqueeSelectDemo() {
  return (
    <Panel title="Trip photos" context="Drag across photos to select them; Shift adds." className="max-w-2xl">
      <MarqueeSelect label="Trip photos" items={photos} defaultValue={["photo-1"]} gridClassName="grid-cols-2 sm:grid-cols-4" />
    </Panel>
  );
}

export default MarqueeSelectDemo;
