"use client";

/**
 * BJORK UI, previews/demo-shell.tsx, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ReactNode } from "react";

// BJORK's demo pages render their scene inside the site's gallery shell (options, code, capture
// frames). Dahomey shows the scene on its own: these keep the pages' API and render only the scene.

type Item = { slug: string; title: string; collection: string; description?: string };

export function getGalleryItem(slug: string): Item {
  return { slug, title: slug, collection: "" };
}

type ShellProps = { children?: ReactNode; [prop: string]: unknown };

export function SimpleComponentDemoPage({ children }: ShellProps) {
  return <div className="flex w-full min-w-0 items-center justify-center">{children}</div>;
}

export function ComponentDemoShell({ children }: ShellProps) {
  return <div className="flex w-full min-w-0 items-center justify-center">{children}</div>;
}

// Option controls live in BJORK's side panel; the scene keeps its default state.
export function ShellRange(_props: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void; [prop: string]: unknown }) {
  return null;
}
export function ShellSegmented<T extends string | number>(_props: { label: string; value: T; onChange: (value: T) => void; options: readonly { label: string; value: T }[]; [prop: string]: unknown }) {
  return null;
}
export function ShellSwitch(_props: { label: string; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  return null;
}
export function ShellActions(_props: { label?: string; children: ReactNode }) {
  return null;
}

export interface MarketingBlockDemoRender {
  isPreview: boolean;
  isFull: boolean;
}

export function MarketingBlockDemo({ render }: { render: (state: MarketingBlockDemoRender) => ReactNode; [prop: string]: unknown }) {
  return <div className="w-full">{render({ isPreview: false, isFull: false })}</div>;
}

export function AppBlockFrame({ children }: { children: (context: { isPreview: boolean; theme: "auto" | "light" | "dark" }) => ReactNode; [prop: string]: unknown }) {
  return <div className="h-[760px] w-full overflow-hidden rounded-[12px]">{children({ isPreview: false, theme: "auto" })}</div>;
}
