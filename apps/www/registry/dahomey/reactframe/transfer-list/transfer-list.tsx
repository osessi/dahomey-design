"use client";

/**
 * Transfer List, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TransferItem {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface TransferListProps {
  items?: TransferItem[];
  /** Ids in the right-hand (chosen) list. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  titles?: [string, string];
  searchable?: boolean;
  /** Height of each list, in px. */
  height?: number;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", line: "color-mix(in srgb, var(--foreground) 7%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 8%, transparent)", box: "color-mix(in srgb, var(--foreground) 22%, transparent)", fill: "var(--foreground)", onFill: "var(--background)", input: "color-mix(in srgb, var(--foreground) 4%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 12%, transparent)", line: "color-mix(in srgb, var(--foreground) 7%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", sel: "color-mix(in srgb, var(--foreground) 6%, transparent)", box: "color-mix(in srgb, var(--foreground) 25%, transparent)", fill: "var(--foreground)", onFill: "var(--surface-1)", input: "color-mix(in srgb, var(--foreground) 3%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
};

const DEFAULT_ITEMS: TransferItem[] = [
  { id: "read", label: "Read projects", description: "View every project and file" },
  { id: "comment", label: "Comment", description: "Leave notes and replies" },
  { id: "edit", label: "Edit content", description: "Change pages and components" },
  { id: "publish", label: "Publish", description: "Push changes live" },
  { id: "invite", label: "Invite members", description: "Add people to the workspace" },
  { id: "billing", label: "Manage billing", description: "Plans, invoices and cards" },
  { id: "api", label: "API keys", description: "Create and revoke tokens" },
  { id: "delete", label: "Delete projects", description: "Remove projects for good", disabled: true },
];

function Box({ state, p }: { state: "on" | "off" | "mixed"; p: (typeof PALETTES)["dark"] }) {
  const on = state !== "off";
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16, borderRadius: 5, border: `1.5px solid ${on ? p.fill : p.box}`, background: on ? p.fill : "transparent", transition: "background 0.15s ease, border-color 0.15s ease" }}>
      {state === "on" && (
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <path d="M2.4 6.3 4.9 8.7 9.6 3.4" stroke={p.onFill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {state === "mixed" && <span style={{ width: 8, height: 2, borderRadius: 1, background: p.onFill }} />}
    </span>
  );
}

export function TransferList({ items = DEFAULT_ITEMS, value, defaultValue = ["read", "comment"], onValueChange, titles = ["Available", "Granted"], searchable = true, height = 300, theme: themeProp, className }: TransferListProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const uid = React.useId();
  const reduce = Boolean(useReducedMotion());
  const [internal, setInternal] = React.useState<string[]>(defaultValue);
  const chosen = value ?? internal;
  const [checked, setChecked] = React.useState<Set<string>>(new Set());
  const [queries, setQueries] = React.useState<[string, string]>(["", ""]);

  const commit = (next: string[]) => {
    // Keep the chosen list in the original item order so moving back and forth is predictable.
    const ordered = items.map((i) => i.id).filter((id) => next.includes(id));
    if (value === undefined) setInternal(ordered);
    onValueChange?.(ordered);
  };

  const sides = [items.filter((i) => !chosen.includes(i.id)), items.filter((i) => chosen.includes(i.id))] as const;
  const visible = sides.map((list, s) => list.filter((i) => i.label.toLowerCase().includes(queries[s].trim().toLowerCase())));

  const move = (from: 0 | 1, all: boolean) => {
    const pick = visible[from].filter((i) => !i.disabled && (all || checked.has(i.id))).map((i) => i.id);
    if (!pick.length) return;
    commit(from === 0 ? [...chosen, ...pick] : chosen.filter((id) => !pick.includes(id)));
    setChecked((c) => new Set([...c].filter((id) => !pick.includes(id))));
  };

  // Double-clicking a row sends just that row across.
  const moveOne = (from: 0 | 1, id: string) => {
    commit(from === 0 ? [...chosen, id] : chosen.filter((x) => x !== id));
    setChecked((c) => new Set([...c].filter((x) => x !== id)));
  };

  const toggle = (id: string) =>
    setChecked((c) => {
      const next = new Set(c);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 36 };

  const panel = (s: 0 | 1) => {
    const list = visible[s];
    const enabled = list.filter((i) => !i.disabled);
    const n = enabled.filter((i) => checked.has(i.id)).length;
    const all: "on" | "off" | "mixed" = n === 0 ? "off" : n === enabled.length ? "on" : "mixed";
    return (
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden" style={{ borderRadius: 12, background: p.panel, border: `1px solid ${p.border}` }}>
        <div className="flex items-center" style={{ gap: 10, padding: "12px 14px", borderBottom: `1px solid ${p.line}` }}>
          <button
            type="button"
            role="checkbox"
            aria-checked={all === "mixed" ? "mixed" : all === "on"}
            aria-label={`Select all in ${titles[s]}`}
            disabled={!enabled.length}
            onClick={() => setChecked((c) => {
              const next = new Set(c);
              enabled.forEach((i) => (all === "on" ? next.delete(i.id) : next.add(i.id)));
              return next;
            })}
            className="flex cursor-pointer items-center rounded border-none bg-transparent p-0 outline-none focus-visible:ring-2 disabled:cursor-default disabled:opacity-40"
            style={{ ["--tw-ring-color" as string]: p.focus }}
          >
            <Box state={all} p={p} />
          </button>
          <span className="flex-1 text-[13.5px] font-semibold">{titles[s]}</span>
          <span className="text-[12px] tabular-nums" style={{ color: p.muted }} aria-live="polite">
            {n > 0 ? `${n} / ${sides[s].length} selected` : `${sides[s].length} ${sides[s].length === 1 ? "item" : "items"}`}
          </span>
        </div>
        {searchable && (
          <div style={{ padding: "10px 10px 4px" }}>
            <label className="relative flex items-center">
              <svg className="pointer-events-none absolute left-2.5" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={p.muted} strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={queries[s]}
                onChange={(e) => setQueries((q) => (s === 0 ? [e.target.value, q[1]] : [q[0], e.target.value]))}
                placeholder="Search"
                aria-label={`Search ${titles[s]}`}
                className="h-8 w-full rounded-lg text-[13px] outline-none"
                style={{ padding: "0 10px 0 30px", background: p.input, border: `1px solid ${p.line}`, color: p.text }}
              />
            </label>
          </div>
        )}
        <ul role="listbox" aria-multiselectable="true" aria-label={titles[s]} className="m-0 flex list-none flex-col overflow-y-auto p-0" style={{ height, padding: 6, scrollbarWidth: "thin" }}>
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((item) => {
              const isOn = checked.has(item.id);
              return (
                <motion.li
                  key={item.id}
                  layoutId={`${uid}-${item.id}`}
                  role="option"
                  aria-selected={isOn}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={item.disabled ? -1 : 0}
                  onClick={() => !item.disabled && toggle(item.id)}
                  onDoubleClick={() => !item.disabled && moveOne(s, item.id)}
                  onKeyDown={(e) => {
                    if ((e.key === " " || e.key === "Enter") && !item.disabled) {
                      e.preventDefault();
                      toggle(item.id);
                    }
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={spring}
                  className="flex cursor-pointer items-center rounded-xl outline-none select-none focus-visible:ring-2"
                  style={{ gap: 10, padding: "8px 10px", background: isOn ? p.sel : "transparent", opacity: item.disabled ? 0.45 : 1, cursor: item.disabled ? "not-allowed" : "pointer", ["--tw-ring-color" as string]: p.focus }}
                  whileHover={item.disabled || isOn ? undefined : { backgroundColor: p.hover }}
                >
                  <Box state={isOn ? "on" : "off"} p={p} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13.5px] font-medium" style={{ color: p.text }}>
                      {item.label}
                    </span>
                    {item.description && (
                      <span className="truncate text-[12px]" style={{ color: p.muted }}>
                        {item.description}
                      </span>
                    )}
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
          {list.length === 0 && (
            <li role="none" className="flex flex-1 items-center justify-center text-[12.5px]" style={{ color: p.faint }}>
              {queries[s] ? "No matches" : "Nothing here yet"}
            </li>
          )}
        </ul>
      </div>
    );
  };

  const leftChecked = visible[0].some((i) => checked.has(i.id) && !i.disabled);
  const rightChecked = visible[1].some((i) => checked.has(i.id) && !i.disabled);
  const btn = (label: string, d: string, onClick: () => void, disabled: boolean) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-2 disabled:cursor-default disabled:opacity-30"
      style={{ width: 36, height: 34, background: p.panel, border: `1px solid ${p.border}`, color: p.text, transition: "opacity 0.15s ease", ["--tw-ring-color" as string]: p.focus }}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  );

  return (
    <LayoutGroup id={uid}>
      <div className={cn("flex w-full flex-col items-stretch sm:flex-row sm:items-center", className)} style={{ gap: 12, fontFamily: "var(--font-sans)", color: p.text }}>
        {panel(0)}
        <div className="flex justify-center sm:flex-col" style={{ gap: 6 }}>
          {btn("Move selected right", "m9 6 6 6-6 6", () => move(0, false), !leftChecked)}
          {btn("Move all right", "m6 6 6 6-6 6M13 6l6 6-6 6", () => move(0, true), !visible[0].some((i) => !i.disabled))}
          {btn("Move selected left", "m15 6-6 6 6 6", () => move(1, false), !rightChecked)}
          {btn("Move all left", "m18 6-6 6 6 6M11 6l-6 6 6 6", () => move(1, true), !visible[1].some((i) => !i.disabled))}
        </div>
        {panel(1)}
      </div>
    </LayoutGroup>
  );
}

export default TransferList;
