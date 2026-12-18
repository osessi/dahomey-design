/*
 * Several ways to read the same records (table, board, list…) as tabs, with the view's own
 * controls on the right of the same row.
 *
 * Tabs, because that is what a keyboard expects: one tab stop, arrows between views, Entrée
 * or Espace to open one. The thumb slides between views (Base UI's indicator, still under
 * reduced motion). Digits 1 to 9 jump to a view when `hotkeys` is on. The host renders the
 * active view only, so a view that is not shown is never computed.
 *
 * Original Dahomey code.
 */
"use client";

import { Tabs } from "@base-ui/react/tabs";
import * as React from "react";
import { cn } from "@/lib/utils";
import { useHotkeys } from "./hotkeys";

export type ViewChoice<V extends string> = {
  value: V;
  label: string;
  icon?: React.ReactNode;
  /** A number after the label: records in that view. */
  count?: number;
};

export type ViewSwitcherProps<V extends string> = {
  /** What the views are views of, for a screen reader: « Vues des contacts ». */
  label: string;
  value: V;
  views: ViewChoice<V>[];
  onValueChange: (value: V) => void;
  /** Controls for the view, on the right of the row. */
  actions?: React.ReactNode;
  /** True while the chosen view loads: the panel dims instead of blanking. */
  pending?: boolean;
  /** Bind 1–9 to the views. */
  hotkeys?: boolean;
  hotkeyScope?: React.RefObject<HTMLElement | null>;
  /** The active view's content. Without it, only the tab row renders. */
  children?: React.ReactNode;
  className?: string;
};

export function ViewSwitcher<V extends string>({ label, value, views, onValueChange, actions, pending = false, hotkeys = false, hotkeyScope, children, className }: ViewSwitcherProps<V>) {
  useHotkeys(
    views.slice(0, 9).map((v, i) => ({ keys: String(i + 1), run: () => onValueChange(v.value) })),
    { enabled: hotkeys, target: hotkeyScope },
  );
  return (
    <Tabs.Root
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string" && next !== value) onValueChange(next as V);
      }}
      className={cn("grid min-w-0 gap-3", className)}
      data-slot="view-switcher"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <Tabs.List aria-label={label} className="relative flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-[var(--seg-track,var(--surface-2))] p-0.5 [scrollbar-width:none]">
          <Tabs.Indicator className="absolute top-1/2 left-0 z-0 h-[var(--active-tab-height)] w-[var(--active-tab-width)] translate-x-[var(--active-tab-left)] -translate-y-1/2 rounded-md bg-[var(--seg-thumb,var(--surface-3))] shadow-[var(--seg-shadow,none)] transition-[translate,width] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none" />
          {views.map((v, i) => (
            <Tabs.Tab
              key={v.value}
              value={v.value}
              aria-keyshortcuts={hotkeys && i < 9 ? String(i + 1) : undefined}
              className="relative z-[1] inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-active:text-foreground motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0"
            >
              {v.icon && <span aria-hidden="true" className="flex">{v.icon}</span>}
              {v.label}
              {v.count !== undefined && <span className="font-mono text-[11px] font-normal text-[var(--faint,var(--muted-foreground))] tabular-nums">{v.count.toLocaleString("fr-FR")}</span>}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children !== undefined && (
        <Tabs.Panel value={value} aria-busy={pending || undefined} className={cn("min-w-0 outline-none transition-opacity duration-200 motion-reduce:transition-none", pending && "opacity-60")}>
          {children}
        </Tabs.Panel>
      )}
    </Tabs.Root>
  );
}
