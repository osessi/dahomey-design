"use client";

/**
 * Tree Table, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface TreeRow {
  id: string;
  name: string;
  /** Values for the extra columns, by column key. */
  values?: Record<string, string | number>;
  children?: TreeRow[];
}

export interface TreeColumn {
  key: string;
  label: string;
  align?: "left" | "right";
  /** CSS grid width, e.g. "96px" or "1fr". */
  width?: string;
  /** Parents show the sum of their children for this (numeric) column. */
  sum?: boolean;
  format?: (value: string | number | undefined, row: TreeRow) => React.ReactNode;
}

export interface TreeTableProps {
  data?: TreeRow[];
  columns?: TreeColumn[];
  /** Label of the first (tree) column. */
  nameLabel?: string;
  defaultExpanded?: string[];
  selectable?: boolean;
  /** Ids of selected leaf rows. */
  defaultSelected?: string[];
  onSelectionChange?: (ids: string[]) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", head: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", line: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3.5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 6%, transparent)", box: "color-mix(in srgb, var(--foreground) 22%, transparent)", fill: "var(--foreground)", onFill: "var(--background)", guide: "color-mix(in srgb, var(--foreground) 8%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", head: "var(--background)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", line: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 2.5%, transparent)", sel: "color-mix(in srgb, var(--foreground) 4.5%, transparent)", box: "color-mix(in srgb, var(--foreground) 25%, transparent)", fill: "var(--foreground)", onFill: "var(--surface-1)", guide: "color-mix(in srgb, var(--foreground) 8%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
};

const kb = (n: number | string | undefined) => (typeof n === "number" ? (n >= 1024 ? `${(n / 1024).toFixed(1)} MB` : `${Math.round(n)} KB`) : "—");

const DEFAULT_COLUMNS: TreeColumn[] = [
  { key: "size", label: "Size", align: "right", width: "96px", sum: true, format: (v) => kb(v) },
  { key: "type", label: "Type", width: "110px" },
  { key: "modified", label: "Modified", width: "110px" },
];

const DEFAULT_DATA: TreeRow[] = [
  {
    id: "src",
    name: "src",
    values: { type: "Folder", modified: "Today" },
    children: [
      {
        id: "components",
        name: "components",
        values: { type: "Folder", modified: "Today" },
        children: [
          { id: "button", name: "button.tsx", values: { size: 6, type: "TypeScript", modified: "Today" } },
          { id: "card", name: "card.tsx", values: { size: 4, type: "TypeScript", modified: "Yesterday" } },
          { id: "dialog", name: "dialog.tsx", values: { size: 12, type: "TypeScript", modified: "Sep 24" } },
        ],
      },
      { id: "lib", name: "lib", values: { type: "Folder", modified: "Sep 22" }, children: [{ id: "utils", name: "utils.ts", values: { size: 2, type: "TypeScript", modified: "Sep 22" } }] },
      { id: "app", name: "app.tsx", values: { size: 9, type: "TypeScript", modified: "Today" } },
    ],
  },
  { id: "public", name: "public", values: { type: "Folder", modified: "Sep 19" }, children: [{ id: "hero", name: "hero.webp", values: { size: 1480, type: "Image", modified: "Sep 19" } }, { id: "favicon", name: "favicon.svg", values: { size: 3, type: "SVG", modified: "Sep 02" } }] },
  { id: "package", name: "package.json", values: { size: 2, type: "JSON", modified: "Sep 26" } },
  { id: "readme", name: "README.md", values: { size: 5, type: "Markdown", modified: "Sep 10" } },
];

const leaves = (r: TreeRow): string[] => (r.children?.length ? r.children.flatMap(leaves) : [r.id]);

// A cell's value; summed columns add up a parent's children.
function valueOf(row: TreeRow, col: TreeColumn): string | number | undefined {
  if (col.sum && row.children?.length) return row.children.reduce((a, c) => a + (Number(valueOf(c, col)) || 0), 0);
  return row.values?.[col.key];
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {open ? <path d="M3.5 18.5V6a1 1 0 0 1 1-1h5l2 2.5h7a1 1 0 0 1 1 1V10M3.5 18.5l2.6-7.2a1 1 0 0 1 .9-.6h13.4a.8.8 0 0 1 .8 1.1l-2.4 6.2a.8.8 0 0 1-.8.5Z" /> : <path d="M4 19.5h16a1 1 0 0 0 1-1v-10a1 1 0 0 0-1-1h-8L10 5H4a1 1 0 0 0-1 1v12.5a1 1 0 0 0 1 1Z" />}
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    </svg>
  );
}

export function TreeTable({ data = DEFAULT_DATA, columns = DEFAULT_COLUMNS, nameLabel = "Name", defaultExpanded = ["src", "components"], selectable = true, defaultSelected = [], onSelectionChange, theme: themeProp, className }: TreeTableProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = Boolean(useReducedMotion());
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set(defaultExpanded));
  const [selected, setSelected] = React.useState<Set<string>>(new Set(defaultSelected));
  const [sort, setSort] = React.useState<{ key: string; dir: 1 | -1 } | null>(null);

  const allParents = React.useMemo(() => {
    const out: string[] = [];
    const walk = (rs: TreeRow[]) => rs.forEach((r) => r.children?.length && (out.push(r.id), walk(r.children)));
    walk(data);
    return out;
  }, [data]);

  const sortRows = (rows: TreeRow[]) => {
    const folders = (r: TreeRow) => (r.children?.length ? 0 : 1);
    return [...rows].sort((a, b) => {
      const f = folders(a) - folders(b);
      if (f !== 0) return f;
      if (!sort) return 0;
      const col = sort.key === "__name" ? null : columns.find((c) => c.key === sort.key);
      const va = col ? valueOf(a, col) : a.name;
      const vb = col ? valueOf(b, col) : b.name;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * sort.dir;
      return String(va ?? "").localeCompare(String(vb ?? "")) * sort.dir;
    });
  };

  const setSel = (next: Set<string>) => {
    setSelected(next);
    onSelectionChange?.([...next]);
  };
  const selState = (r: TreeRow): "on" | "off" | "mixed" => {
    const ls = leaves(r);
    const n = ls.filter((id) => selected.has(id)).length;
    return n === 0 ? "off" : n === ls.length ? "on" : "mixed";
  };
  const toggleSel = (r: TreeRow) => {
    const ls = leaves(r);
    const on = selState(r) === "on";
    const next = new Set(selected);
    ls.forEach((id) => (on ? next.delete(id) : next.add(id)));
    setSel(next);
  };
  const toggleOpen = (id: string) =>
    setExpanded((e) => {
      const next = new Set(e);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const grid = `minmax(220px, 1fr) ${columns.map((c) => c.width ?? "1fr").join(" ")}`;
  const allLeaves = data.flatMap(leaves);
  const totalSel = allLeaves.filter((id) => selected.has(id)).length;

  const box = (state: "on" | "off" | "mixed") => (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center" style={{ width: 15, height: 15, borderRadius: 4, border: `1.5px solid ${state !== "off" ? p.fill : p.box}`, background: state !== "off" ? p.fill : "transparent", transition: "background 0.15s ease" }}>
      {state === "on" && (
        <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
          <path d="M2.4 6.3 4.9 8.7 9.6 3.4" stroke={p.onFill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {state === "mixed" && <span style={{ width: 7, height: 2, borderRadius: 1, background: p.onFill }} />}
    </span>
  );

  const renderRows = (rows: TreeRow[], level: number): React.ReactNode =>
    sortRows(rows).map((row) => {
      const kids = row.children ?? [];
      const isParent = kids.length > 0;
      const open = isParent && expanded.has(row.id);
      const state = selectable ? selState(row) : "off";
      return (
        <React.Fragment key={row.id}>
          <motion.div
            role="row"
            aria-level={level + 1}
            aria-expanded={isParent ? open : undefined}
            aria-selected={selectable ? state === "on" : undefined}
            className="grid items-center bg-[var(--tt-bg)] hover:bg-[var(--tt-hover)]"
            style={{ gridTemplateColumns: grid, minHeight: 42, borderBottom: `1px solid ${p.line}`, ["--tt-bg" as string]: state !== "off" ? p.sel : "transparent", ["--tt-hover" as string]: state !== "off" ? p.sel : p.hover, transition: "background-color 0.15s ease" }}
            initial={level > 0 && !reduce ? { opacity: 0, y: -6 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div role="gridcell" className="flex min-w-0 items-center" style={{ gap: 8, paddingLeft: 12 + level * 22, paddingRight: 12, position: "relative" }}>
              {/* Indent guides */}
              {Array.from({ length: level }, (_, i) => (
                <span key={i} aria-hidden="true" className="absolute top-0 bottom-0" style={{ left: 12 + i * 22 + 9, width: 1, background: p.guide }} />
              ))}
              {isParent ? (
                <button
                  type="button"
                  aria-label={`${open ? "Collapse" : "Expand"} ${row.name}`}
                  onClick={() => toggleOpen(row.id)}
                  className="flex shrink-0 cursor-pointer items-center justify-center rounded-md border-none bg-transparent outline-none focus-visible:ring-2"
                  style={{ width: 18, height: 18, color: p.muted, ["--tw-ring-color" as string]: p.focus }}
                >
                  <motion.svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" animate={{ rotate: open ? 90 : 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
                    <path d="m9 6 6 6-6 6" />
                  </motion.svg>
                </button>
              ) : (
                <span className="shrink-0" style={{ width: 18 }} />
              )}
              {selectable && (
                <button type="button" role="checkbox" aria-checked={state === "mixed" ? "mixed" : state === "on"} aria-label={`Select ${row.name}`} onClick={() => toggleSel(row)} className="flex shrink-0 cursor-pointer items-center rounded border-none bg-transparent p-0 outline-none focus-visible:ring-2" style={{ ["--tw-ring-color" as string]: p.focus }}>
                  {box(state)}
                </button>
              )}
              <span className="shrink-0" style={{ color: isParent ? p.text : p.muted }}>
                {isParent ? <FolderIcon open={open} /> : <FileIcon />}
              </span>
              <span className={cn("truncate text-[13.5px]", isParent ? "font-semibold" : "font-medium")} style={{ color: p.text, cursor: isParent ? "pointer" : undefined }} onClick={() => isParent && toggleOpen(row.id)}>
                {row.name}
              </span>
            </div>
            {columns.map((col) => {
              const v = valueOf(row, col);
              return (
                <div key={col.key} role="gridcell" className="truncate text-[13px] tabular-nums" style={{ padding: "0 12px", textAlign: col.align ?? "left", color: p.muted }}>
                  {col.format ? col.format(v, row) : (v ?? "—")}
                </div>
              );
            })}
          </motion.div>
          <AnimatePresence initial={false}>{open && renderRows(kids, level + 1)}</AnimatePresence>
        </React.Fragment>
      );
    });

  const header = (label: string, key: string, align: "left" | "right" = "left", paddingLeft = 12) => {
    const active = sort?.key === key;
    return (
      <div role="columnheader" aria-sort={active ? (sort!.dir === 1 ? "ascending" : "descending") : "none"} style={{ padding: `0 12px 0 ${paddingLeft}px`, textAlign: align }}>
        <button
          type="button"
          onClick={() => setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }))}
          className="inline-flex cursor-pointer items-center rounded border-none bg-transparent p-0 text-[12px] font-semibold tracking-wide uppercase outline-none focus-visible:ring-2"
          style={{ gap: 4, color: active ? p.text : p.muted, ["--tw-ring-color" as string]: p.focus, flexDirection: align === "right" ? "row-reverse" : "row" }}
        >
          {label}
          <motion.svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" animate={{ rotate: active && sort!.dir === -1 ? 180 : 0, opacity: active ? 1 : 0.35 }} transition={{ duration: reduce ? 0 : 0.18 }}>
            <path d="m6 15 6-6 6 6" />
          </motion.svg>
        </button>
      </div>
    );
  };

  return (
    <div className={cn("flex w-full flex-col overflow-hidden", className)} style={{ borderRadius: 12, background: p.panel, border: `1px solid ${p.border}`, fontFamily: "var(--font-sans)", color: p.text }}>
      <div className="flex items-center justify-between" style={{ gap: 12, padding: "10px 12px", borderBottom: `1px solid ${p.line}` }}>
        <span className="text-[12.5px] tabular-nums" style={{ color: p.muted }} aria-live="polite">
          {selectable && totalSel > 0 ? `${totalSel} of ${allLeaves.length} files selected` : `${allLeaves.length} files`}
        </span>
        <div className="flex" style={{ gap: 6 }}>
          {[
            { label: "Expand all", on: () => setExpanded(new Set(allParents)) },
            { label: "Collapse all", on: () => setExpanded(new Set()) },
          ].map((b) => (
            <button key={b.label} type="button" onClick={b.on} className="h-7 cursor-pointer rounded-md bg-transparent text-[12px] font-medium outline-none focus-visible:ring-2" style={{ padding: "0 9px", border: `1px solid ${p.border}`, color: p.text, ["--tw-ring-color" as string]: p.focus }}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <div role="treegrid" aria-label="Files" style={{ minWidth: 520 }}>
          <div role="row" className="grid items-center" style={{ gridTemplateColumns: grid, height: 38, background: p.head, borderBottom: `1px solid ${p.line}` }}>
            {header(nameLabel, "__name", "left", selectable ? 61 : 38)}
            {columns.map((c) => (
              <React.Fragment key={c.key}>{header(c.label, c.key, c.align)}</React.Fragment>
            ))}
          </div>
          <AnimatePresence initial={false}>{renderRows(data, 0)}</AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default TreeTable;
