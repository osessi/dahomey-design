"use client";

/**
 * Design Components Folder, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import { ArrowRight } from "lucide-react";
import { DesignFolderScene, useFolderFan } from "./DesignFolderScene";

export interface DesignComponentsFolderProps {
  color?: string;
  className?: string;
  disableLinks?: boolean;
  /**
   * The element used for links. Defaults to a plain `a`, so this component works
   * in any React app with no adaptation. In Next.js, pass `next/link` to keep
   * client-side navigation and prefetching: `linkComponent={Link}`.
   */
  linkComponent?: React.ElementType;
}

export function DesignComponentsFolder({
  color,
  className,
  disableLinks = false,
  linkComponent: Link = "a",
}: DesignComponentsFolderProps) {
  const { stageRef, cardMotion } = useFolderFan();
  return (
    <DesignFolderScene color={color} className={className} stageRef={stageRef}>

            {/* Card 0: Calendar (calendar.tsx) -> Indigo/Purple Tint */}
            <div
              {...cardMotion(0)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/calendar"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">calendar.tsx</span>
                    <div className="size-2 rounded-full bg-brand-2/40" />
                  </div>

                  <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden w-full">
                    <div className="w-full p-1.5 rounded-xl bg-card border-brand-2/20 space-y-1 my-auto text-[6.5px]">
                      <div className="flex items-center justify-between border-b border-border/40 pb-0.5 px-0.5">
                        <div className="flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-brand-2 animate-pulse" />
                          <span className="font-extrabold text-[7.5px] text-foreground">August 2026</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-muted-foreground text-[6px]">
                          <span className="size-3 rounded bg-muted/60 border border-border flex items-center justify-center font-semibold">‹</span>
                          <span className="size-3 rounded bg-muted/60 border border-border flex items-center justify-center font-semibold">›</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-7 gap-0.5 font-extrabold text-muted-foreground/70 text-center text-[5.5px] uppercase">
                        <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                      </div>
                      <div className="grid grid-cols-7 gap-0.5 text-center font-semibold text-[6px] items-center">
                        <span className="text-muted-foreground/30 py-0.5">30</span>
                        <span className="text-muted-foreground/30 py-0.5">31</span>
                        <span className="py-0.5 rounded text-foreground">1</span>
                        <span className="py-0.5 rounded text-foreground">2</span>
                        <span className="py-0.5 rounded text-foreground">3</span>
                        <span className="py-0.5 rounded text-foreground">4</span>
                        <span className="py-0.5 rounded text-foreground">5</span>
                        <span className="py-0.5 rounded-l-md bg-brand-2 text-white font-semibold">14</span>
                        <span className="py-0.5 bg-brand-2/20 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] font-extrabold">15</span>
                        <span className="py-0.5 bg-brand-2/20 text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] font-extrabold">16</span>
                        <span className="py-0.5 rounded-r-md bg-brand-2 text-white font-semibold">17</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] truncate">
                      Calendar
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Date Picker Grid
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-brand-2/10 flex items-center justify-center text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] transition-all group-hover:bg-brand-2 group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 1: Data Table (data-table.tsx) -> Emerald/Teal Tint */}
            <div
              {...cardMotion(1)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/data-table"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">data-table.tsx</span>
                    <div className="size-2 rounded-full bg-brand-3/40" />
                  </div>

                  <div className="flex-1 flex flex-col justify-center items-center relative overflow-hidden w-full">
                    <div className="w-full p-1.5 rounded-xl bg-card border-brand-3/20 space-y-1 my-auto text-[6px]">
                      <div className="flex justify-between items-center border-b border-border/40 pb-1 px-0.5">
                        <div className="flex items-center gap-1">
                          <span className="font-extrabold text-foreground text-[6.5px]">Invoices</span>
                          <span className="px-1 py-0.2 rounded bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] font-mono text-[5px]">128 total</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-1 items-center bg-brand-3/10 p-0.5 rounded border border-brand-3/20 text-[5.5px]">
                        <span className="col-span-1 text-center text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] font-semibold">☑</span>
                        <span className="col-span-6 font-semibold text-foreground truncate">Alex Rivers</span>
                        <span className="col-span-5 text-right font-extrabold text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))]">$1,250.00</span>
                      </div>
                    </div>
                  </div>

                  <span className="absolute top-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-brand-3 text-white z-10">
                    New
                  </span>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] truncate">
                      Data Table
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Sortable Table
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-brand-3/10 flex items-center justify-center text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] transition-all group-hover:bg-brand-3 group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 2: Map (fleet-tracker.tsx) -> Blue/Sky Tint */}
            <div
              {...cardMotion(2)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/fleet-tracker"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">fleet-tracker.tsx</span>
                    <div className="size-2 rounded-full bg-primary/40" />
                  </div>

                  <div className="w-full h-full rounded-lg bg-primary/10 border border-primary/20 relative flex items-center justify-center my-auto overflow-hidden">
                    <svg className="absolute inset-0 w-full h-full pointer-events-none fill-primary/20 stroke-primary/50 stroke-1" viewBox="0 0 100 100">
                      <path d="M 45 10 Q 55 12, 60 20 Q 65 25, 75 30 Q 80 40, 70 50 Q 75 60, 68 75 Q 60 85, 55 90 Q 50 82, 45 78 Q 40 70, 32 65 Q 25 60, 28 50 Q 30 40, 35 30 Q 32 20, 45 10 Z" />
                    </svg>
                    <div className="absolute top-[48%] left-[50%] z-10 -translate-x-1/2 -translate-y-1/2">
                      <span className="size-3 rounded-full bg-destructive/30 block animate-ping absolute inset-0" />
                      <span className="size-2 rounded-full bg-destructive block ring-2 ring-destructive/40 border border-white" />
                    </div>
                    <div className="absolute bottom-1 left-1 px-1 py-0.2 rounded bg-background/90 border border-primary/30 text-[5px] font-semibold text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]">
                      Bangladesh
                    </div>
                  </div>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] truncate">
                      Map
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Fleet Tracker Map
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] transition-all group-hover:bg-primary group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 3: Breadcrumb (breadcrumb.tsx) -> Violet/Fuchsia Tint */}
            <div
              {...cardMotion(3)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/breadcrumb"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">breadcrumb.tsx</span>
                    <div className="size-2 rounded-full bg-brand-2/40" />
                  </div>

                  <div className="w-full flex items-center justify-center my-auto">
                    <div className="px-3 py-2 rounded-xl bg-card border-brand-2/20 flex items-center gap-1.5 text-[8px] font-semibold">
                      <span className="text-muted-foreground">Docs</span>
                      <span className="text-muted-foreground/50">/</span>
                      <span className="text-muted-foreground">Components</span>
                      <span className="text-muted-foreground/50">/</span>
                      <span className="text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] font-extrabold">Breadcrumb</span>
                    </div>
                  </div>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] truncate">
                      Breadcrumb
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Truncated Navigation
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-brand-2/10 flex items-center justify-center text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] transition-all group-hover:bg-brand-2 group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 4: Dock (dock.tsx) -> Amber/Orange Tint */}
            <div
              {...cardMotion(4)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/dock"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">dock.tsx</span>
                    <div className="size-2 rounded-full bg-primary/40" />
                  </div>

                  <div className="w-full flex items-center justify-center my-auto">
                    <div className="px-2.5 py-1.5 rounded-xl bg-card border-primary/20 flex items-end gap-1.5">
                      <div className="size-4 rounded-lg bg-destructive/80 flex items-center justify-center text-[7px] text-white font-semibold">A</div>
                      <div className="size-4 rounded-lg bg-primary/80 flex items-center justify-center text-[7px] text-white font-semibold">B</div>
                      <div className="size-5 rounded-lg bg-primary text-white flex items-center justify-center text-[9px] font-semibold -translate-y-1">★</div>
                      <div className="size-4 rounded-lg bg-brand-3/80 flex items-center justify-center text-[7px] text-white font-semibold">C</div>
                    </div>
                  </div>

                  <span className="absolute top-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-primary text-white z-10">
                    New
                  </span>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] truncate">
                      Dock
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Dock magnification
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] transition-all group-hover:bg-primary group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 5: File Upload (file-upload.tsx) -> Rose/Pink Tint */}
            <div
              {...cardMotion(5)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/file-upload"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">file-upload.tsx</span>
                    <div className="size-2 rounded-full bg-destructive/40" />
                  </div>

                  <div className="w-full max-w-[130px] p-2 rounded-xl bg-card border-dashed border-destructive/60 text-center space-y-1 my-auto mx-auto">
                    <span className="text-xs text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] font-semibold">☁</span>
                    <div className="text-[8px] font-semibold text-foreground">Drag &amp; Drop File</div>
                  </div>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] truncate">
                      File Upload
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Drag &amp; Drop Motion
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-destructive/10 flex items-center justify-center text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))] transition-all group-hover:bg-destructive group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 6: Network Graph (network-graph.tsx) -> Cyan/Blue Tint */}
            <div
              {...cardMotion(6)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/network-graph"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">network-graph.tsx</span>
                    <div className="size-2 rounded-full bg-brand-3/40" />
                  </div>

                  <div className="w-full h-full relative flex items-center justify-center p-1 my-auto overflow-hidden">
                    <div className="size-20 rounded-full border border-dashed border-brand-3/35 absolute flex items-center justify-center pointer-events-none">
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 size-3 rounded-full bg-brand-3 text-[5px] font-semibold text-white flex items-center justify-center">A</div>
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 size-3 rounded-full bg-primary text-[5px] font-semibold text-white flex items-center justify-center">B</div>
                    </div>
                    <div className="size-5 rounded-full bg-brand-3 text-white font-semibold text-[7px] flex items-center justify-center z-10 border-2 border-background ring-2 ring-brand-3/20">Core</div>
                  </div>

                  <span className="absolute top-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-brand-3 text-white z-10">
                    New
                  </span>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] truncate">
                      Network Graph
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Node Graph Canvas
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-brand-3/10 flex items-center justify-center text-[color-mix(in_srgb,var(--brand-3)_70%,var(--foreground))] transition-all group-hover:bg-brand-3 group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Card 7: Navbar (navbar.tsx) -> Purple/Primary Tint */}
            <div
              {...cardMotion(7)}
              className="absolute rounded-xl overflow-hidden cursor-pointer group bg-card p-4 flex flex-col justify-between"
            >
              <Link href={disableLinks ? "#" : "/docs/nextjs/navbar"} onClick={disableLinks ? (e: React.MouseEvent) => e.preventDefault() : undefined} className="w-full h-full flex flex-col justify-between">
                {/* Top: Miniature Illustration Container */}
                <div className="w-full flex-1 rounded-xl bg-[#F7F7F6] dark:bg-background/50 p-2.5 flex flex-col justify-between overflow-hidden relative mb-2">
                  <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5 shrink-0">
                    <div className="flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-destructive/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-primary/80 inline-block" />
                      <span className="size-1.5 rounded-full bg-brand-3/80 inline-block" />
                    </div>
                    <span className="text-[9px] font-mono text-muted-foreground/70 truncate max-w-[120px] font-semibold">navbar.tsx</span>
                    <div className="size-2 rounded-full bg-brand-2/40" />
                  </div>

                  <div className="w-full my-auto px-0.5">
                    <div className="w-full p-1.5 rounded-xl bg-card border-brand-2/20 flex items-center justify-between px-2.5">
                      <div className="flex items-center gap-1.5 text-[8.5px] font-semibold text-foreground">
                        <span className="size-2 rounded bg-brand-2" />
                        <span>DocsUI</span>
                      </div>
                      <div className="flex items-center gap-2 text-[7px] font-semibold text-muted-foreground">
                        <span>Docs</span>
                        <span className="px-2 py-0.5 rounded-md bg-brand-2 text-white font-extrabold text-[6.5px]">Login</span>
                      </div>
                    </div>
                  </div>

                  <span className="absolute top-2.5 right-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-brand-2 text-white z-10">
                    Core
                  </span>
                </div>

                {/* Bottom: Card Info & Arrow */}
                <div className="flex items-center justify-between pt-1 shrink-0">
                  <div className="min-w-0 pr-1">
                    <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] truncate">
                      Navbar
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5 font-medium truncate">
                      Responsive Header
                    </p>
                  </div>
                  <div className="size-7 rounded-lg bg-brand-2/10 flex items-center justify-center text-[color-mix(in_srgb,var(--brand-2)_70%,var(--foreground))] transition-all group-hover:bg-brand-2 group-hover:text-white shrink-0">
                    <ArrowRight className="size-3.5" />
                  </div>
                </div>
              </Link>
            </div>

    </DesignFolderScene>
  );
}

export default DesignComponentsFolder;
