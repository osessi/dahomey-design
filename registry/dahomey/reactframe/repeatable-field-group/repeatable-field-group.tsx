"use client";

/**
 * Repeatable Field Group, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, AnimatePresence, Reorder, useDragControls, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface RepeatableField {
  key: string;
  label: string;
  type?: "text" | "email" | "number" | "url" | "select";
  placeholder?: string;
  /** For type "select". */
  options?: { value: string; label: string }[];
  /** Flex grow of this column (default 1). */
  grow?: number;
  /** Value a new row starts with. */
  initial?: string;
}

export type RepeatableRow = Record<string, string>;

export interface RepeatableFieldGroupProps {
  fields?: RepeatableField[];
  value?: RepeatableRow[];
  defaultValue?: RepeatableRow[];
  onValueChange?: (rows: RepeatableRow[]) => void;
  /** Rows can't be removed below this. */
  min?: number;
  /** The add button disables at this many rows. */
  max?: number;
  label?: string;
  description?: string;
  addLabel?: string;
  /** Show drag handles to reorder rows. */
  reorderable?: boolean;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", input: "color-mix(in srgb, var(--foreground) 4%, transparent)", inputBorder: "color-mix(in srgb, var(--foreground) 12%, transparent)", inputHover: "color-mix(in srgb, var(--foreground) 22%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", hover: "color-mix(in srgb, var(--foreground) 7%, transparent)", danger: "var(--destructive)", dashed: "color-mix(in srgb, var(--foreground) 18%, transparent)", option: "var(--surface-1)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 50%, transparent)", faint: "color-mix(in srgb, var(--foreground) 30%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", input: "var(--surface-1)", inputBorder: "color-mix(in srgb, var(--foreground) 14%, transparent)", inputHover: "color-mix(in srgb, var(--foreground) 28%, transparent)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)", hover: "color-mix(in srgb, var(--foreground) 5%, transparent)", danger: "var(--destructive)", dashed: "color-mix(in srgb, var(--foreground) 20%, transparent)", option: "var(--surface-1)" },
};

const DEFAULT_FIELDS: RepeatableField[] = [
  { key: "email", label: "Email", type: "email", placeholder: "name@company.com", grow: 1.6 },
  {
    key: "role",
    label: "Role",
    type: "select",
    initial: "viewer",
    options: [
      { value: "admin", label: "Admin" },
      { value: "editor", label: "Editor" },
      { value: "viewer", label: "Viewer" },
    ],
  },
];

const DEFAULT_ROWS: RepeatableRow[] = [
  { email: "maya@example.com", role: "admin" },
  { email: "leo@example.com", role: "editor" },
];

type Row = { id: string; values: RepeatableRow };

export function RepeatableFieldGroup({ fields = DEFAULT_FIELDS, value, defaultValue = DEFAULT_ROWS, onValueChange, min = 1, max = 6, label = "Invite teammates", description = "They'll get an email with a link to join.", addLabel = "Add another", reorderable = true, theme: themeProp, className }: RepeatableFieldGroupProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const uid = React.useId();
  const reduce = Boolean(useReducedMotion());
  const seq = React.useRef(0);
  const [rows, setRows] = React.useState<Row[]>(() => (value ?? defaultValue).map((values, i) => ({ id: `r${i}`, values })));
  const focusNext = React.useRef<string | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  // Controlled: keep our row ids, but take the values from the prop.
  const shown: Row[] = value ? value.map((values, i) => ({ id: rows[i]?.id ?? `c${i}`, values })) : rows;

  const commit = (next: Row[]) => {
    setRows(next);
    onValueChange?.(next.map((r) => r.values));
  };
  const blank = (): RepeatableRow => Object.fromEntries(fields.map((f) => [f.key, f.initial ?? ""]));
  const add = () => {
    if (shown.length >= max) return;
    seq.current += 1;
    const id = `n${seq.current}`;
    focusNext.current = id;
    commit([...shown, { id, values: blank() }]);
  };
  const remove = (id: string) => {
    if (shown.length <= min) return;
    const i = shown.findIndex((r) => r.id === id);
    const next = shown.filter((r) => r.id !== id);
    // Hand focus to the row that takes its place, so keyboard users don't land on <body>.
    focusNext.current = next[Math.min(i, next.length - 1)]?.id ?? null;
    commit(next);
  };
  const edit = (id: string, key: string, v: string) => commit(shown.map((r) => (r.id === id ? { ...r, values: { ...r.values, [key]: v } } : r)));

  React.useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    (listRef.current?.querySelector(`[data-row="${id}"] input, [data-row="${id}"] select`) as HTMLElement | null)?.focus({ preventScroll: true });
  });

  const fieldStyle: React.CSSProperties = { height: 38, borderRadius: 10, background: p.input, border: `1px solid ${p.inputBorder}`, color: p.text, fontSize: 13.5, ["--rf-hover" as string]: p.inputHover, ["--tw-ring-color" as string]: p.focus };
  const fieldClass = "w-full min-w-0 outline-none transition-[border-color] duration-150 hover:[border-color:var(--rf-hover)] focus-visible:ring-2 focus:[border-color:var(--rf-hover)]";
  const full = shown.length >= max;

  return (
    <div role="group" aria-labelledby={`${uid}-label`} className={cn("flex w-full flex-col", className)} style={{ gap: 14, padding: 18, borderRadius: 12, background: p.panel, border: `1px solid ${p.border}`, fontFamily: "var(--font-sans)", color: p.text }}>
      <div className="flex flex-col" style={{ gap: 3 }}>
        <span id={`${uid}-label`} className="text-[14.5px] font-semibold">
          {label}
        </span>
        {description && (
          <span className="text-[12.5px]" style={{ color: p.muted }}>
            {description}
          </span>
        )}
      </div>

      <div className="flex items-center text-[11.5px] font-medium tracking-wide uppercase" style={{ gap: 8, color: p.faint, paddingLeft: reorderable ? 26 : 0, paddingRight: 36 }} aria-hidden="true">
        {fields.map((f) => (
          <span key={f.key} style={{ flex: f.grow ?? 1, minWidth: 0 }}>
            {f.label}
          </span>
        ))}
      </div>

      <Reorder.Group ref={listRef} as="div" axis="y" values={shown} onReorder={commit} className="flex flex-col" style={{ gap: 8, marginTop: -6 }}>
        <AnimatePresence initial={false}>
          {shown.map((row, i) => (
            <FieldRow key={row.id} row={row} index={i} fields={fields} p={p} reduce={reduce} reorderable={reorderable && shown.length > 1} canRemove={shown.length > min} fieldStyle={fieldStyle} fieldClass={fieldClass} onEdit={edit} onRemove={remove} onEnter={i === shown.length - 1 ? add : undefined} />
          ))}
        </AnimatePresence>
      </Reorder.Group>

      <div className="flex items-center justify-between" style={{ gap: 12 }}>
        <motion.button
          type="button"
          onClick={add}
          disabled={full}
          whileTap={full || reduce ? undefined : { scale: 0.97 }}
          className="flex cursor-pointer items-center rounded-[10px] text-[13px] font-medium outline-none hover:bg-[var(--rf-add-hover)] focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ height: 34, padding: "0 12px 0 10px", gap: 7, border: `1px dashed ${p.dashed}`, color: p.text, ["--rf-add-hover" as string]: p.hover, ["--tw-ring-color" as string]: p.focus }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {addLabel}
        </motion.button>
        <span className="text-[12px] tabular-nums" style={{ color: p.faint }} aria-live="polite">
          {shown.length} of {max}
        </span>
      </div>
    </div>
  );
}

interface FieldRowProps {
  row: Row;
  index: number;
  fields: RepeatableField[];
  p: (typeof PALETTES)["dark"];
  reduce: boolean;
  reorderable: boolean;
  canRemove: boolean;
  fieldStyle: React.CSSProperties;
  fieldClass: string;
  onEdit: (id: string, key: string, v: string) => void;
  onRemove: (id: string) => void;
  onEnter?: () => void;
}

function FieldRow({ row, index, fields, p, reduce, reorderable, canRemove, fieldStyle, fieldClass, onEdit, onRemove, onEnter }: FieldRowProps) {
  const controls = useDragControls();
  const [dragging, setDragging] = React.useState(false);
  return (
    <Reorder.Item
      as="div"
      value={row}
      data-row={row.id}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      className="relative flex items-center"
      style={{ gap: 8, zIndex: dragging ? 2 : 1, background: p.panel, borderRadius: 10 }}
      initial={reduce ? false : { opacity: 0, height: 0, y: -6 }}
      animate={{ opacity: 1, height: 38, y: 0, scale: dragging ? 1.02 : 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, x: 24, transition: { duration: 0.2 } }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }}
    >
      {reorderable ? (
        <button
          type="button"
          aria-label={`Reorder row ${index + 1}`}
          onPointerDown={(e) => {
            e.preventDefault();
            controls.start(e);
          }}
          className="flex shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none hover:bg-[var(--rf-hover-bg)] focus-visible:ring-2 active:cursor-grabbing"
          style={{ width: 18, height: 30, color: dragging ? p.text : p.faint, ["--rf-hover-bg" as string]: p.hover, ["--tw-ring-color" as string]: p.focus }}
        >
          <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" aria-hidden="true">
            {[3, 8, 13].flatMap((y) => [<circle key={`a${y}`} cx="2.5" cy={y} r="1.4" />, <circle key={`b${y}`} cx="7.5" cy={y} r="1.4" />])}
          </svg>
        </button>
      ) : (
        <span aria-hidden="true" style={{ width: 18 }} />
      )}
      {fields.map((f) => {
        const v = row.values[f.key] ?? "";
        const aria = `${f.label}, row ${index + 1}`;
        return (
          <div key={f.key} className="relative flex items-center" style={{ flex: f.grow ?? 1, minWidth: 0, boxShadow: dragging ? "0 10px 24px -10px color-mix(in srgb, var(--foreground) 60%, transparent)" : "none", borderRadius: 10 }}>
            {f.type === "select" ? (
              <>
                <select aria-label={aria} value={v} onChange={(e) => onEdit(row.id, f.key, e.target.value)} className={cn(fieldClass, "cursor-pointer appearance-none")} style={{ ...fieldStyle, padding: "0 30px 0 11px" }}>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value} style={{ background: p.option, color: p.text }}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <svg className="pointer-events-none absolute right-2.5" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={p.muted} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 4.5 6 7.5 9 4.5" />
                </svg>
              </>
            ) : (
              <input
                type={f.type ?? "text"}
                aria-label={aria}
                value={v}
                placeholder={f.placeholder}
                onChange={(e) => onEdit(row.id, f.key, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && onEnter) {
                    e.preventDefault();
                    onEnter();
                  }
                }}
                className={cn(fieldClass, "placeholder:text-[var(--rf-ph)]")}
                style={{ ...fieldStyle, padding: "0 11px", ["--rf-ph" as string]: p.faint }}
              />
            )}
          </div>
        );
      })}
      <motion.button
        type="button"
        aria-label={`Remove row ${index + 1}`}
        disabled={!canRemove}
        onClick={() => onRemove(row.id)}
        whileTap={canRemove && !reduce ? { scale: 0.88 } : undefined}
        className="flex shrink-0 cursor-pointer items-center justify-center rounded-[9px] outline-none hover:bg-[var(--rf-del-bg)] hover:text-[var(--rf-del)] focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-30"
        style={{ width: 28, height: 28, color: p.muted, ["--rf-del" as string]: p.danger, ["--rf-del-bg" as string]: `color-mix(in srgb, ${p.danger} 12%, transparent)`, ["--tw-ring-color" as string]: p.focus }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />
        </svg>
      </motion.button>
    </Reorder.Item>
  );
}

export default RepeatableFieldGroup;
