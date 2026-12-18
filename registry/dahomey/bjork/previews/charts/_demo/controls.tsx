"use client";

/**
 * BJORK UI, previews/charts/_demo/controls.tsx, from BJORK UI (https://ui.isaiahbjork.com).
 * Copyright (c) 2026 Isaiah Bjork. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Shared demo controls for the chart pages. Not part of any installable component.

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BjorkButton } from "../../../primitives/button";
import { BjorkButtonGroup } from "../../../primitives/button-group";

export function OptionGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (v: T) => void;
}) {
  return (
    <BjorkButtonGroup aria-label={label}>
      {options.map((o) => (
        <BjorkButton
          key={String(o.value)}
          size="sm"
          variant={value === o.value ? "secondary" : "ghost"}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="tabular-nums"
        >
          {o.label}
        </BjorkButton>
      ))}
    </BjorkButtonGroup>
  );
}

export function ToggleButton({ pressed, onClick, children }: { pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <BjorkButton size="sm" variant="outline" aria-pressed={pressed} onClick={onClick}>
      {children}
    </BjorkButton>
  );
}

export function ControlRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>;
}

// Demo column: a fixed max width that shrinks with the phone viewport instead of collapsing.
// Below lg the shell's toolbar floats over the top of the stage, so the column starts under it.
export function DemoColumn({ width, children, className }: { width: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-5 max-lg:pt-16", className)} style={{ width: `min(${width}px, calc(100vw - 56px))` }}>
      {children}
    </div>
  );
}
