"use client";

/**
 * List Group, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ListGroupIcon = "user" | "bell" | "lock" | "card" | "globe" | "trash" | "settings" | "mail";

export interface ListGroupItem {
  id: string;
  label: string;
  description?: string;
  icon?: ListGroupIcon | React.ReactNode;
  /** A count or short tag on the right. */
  badge?: string | number;
  href?: string;
  disabled?: boolean;
  /** danger: for destructive actions like "Delete account". */
  tone?: "default" | "danger";
}

export interface ListGroupProps {
  items?: ListGroupItem[];
  /** single: one item is active and the highlight slides to it. none: plain actions or links. */
  selectable?: "single" | "none";
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Called for every activation (click, Enter), selectable or not. */
  onItemClick?: (item: ListGroupItem) => void;
  /** bordered: framed with dividers. inset: framed, rows as separate pills. flush: no frame. */
  variant?: "bordered" | "inset" | "flush";
  showChevron?: boolean;
  label?: string;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", line: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", active: "color-mix(in srgb, var(--foreground) 8%, transparent)", bar: "var(--foreground)", icon: "color-mix(in srgb, var(--foreground) 6%, transparent)", badge: "color-mix(in srgb, var(--foreground) 10%, transparent)", danger: "var(--destructive)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 52%, transparent)", faint: "color-mix(in srgb, var(--foreground) 28%, transparent)", panel: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", line: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", active: "color-mix(in srgb, var(--foreground) 5%, transparent)", bar: "var(--foreground)", icon: "color-mix(in srgb, var(--foreground) 5%, transparent)", badge: "color-mix(in srgb, var(--foreground) 7%, transparent)", danger: "var(--destructive)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
};

const ICONS: Record<ListGroupIcon, string[]> = {
  user: ["M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", "M4.5 20.5a7.5 7.5 0 0 1 15 0"],
  bell: ["M5 17h14l-1.4-2a3.2 3.2 0 0 1-.6-1.9V10a5 5 0 0 0-10 0v3.1a3.2 3.2 0 0 1-.6 1.9Z", "M10 20a2.2 2.2 0 0 0 4 0"],
  lock: ["M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z", "M8 11V7.5a4 4 0 0 1 8 0V11"],
  card: ["M5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5Z", "M3 10h18"],
  globe: ["M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", "M3 12h18", "M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"],
  trash: ["M4 7h16", "M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7", "m6 7 .9 12.2A2 2 0 0 0 8.9 21h6.2a2 2 0 0 0 2-1.8L18 7"],
  settings: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4Z"],
  mail: ["M5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5Z", "m3.5 7.5 7.4 5.2a2 2 0 0 0 2.2 0l7.4-5.2"],
};

const DEFAULT_ITEMS: ListGroupItem[] = [
  { id: "profile", label: "Profile", description: "Name, photo and bio", icon: "user" },
  { id: "notifications", label: "Notifications", icon: "bell", badge: 3 },
  { id: "security", label: "Security", description: "Password and two-factor", icon: "lock" },
  { id: "billing", label: "Billing", description: "Pro plan · renews Oct 12", icon: "card" },
  { id: "language", label: "Language", description: "English (US)", icon: "globe" },
  { id: "delete", label: "Delete account", icon: "trash", tone: "danger" },
];

export function ListGroup({ items = DEFAULT_ITEMS, selectable = "single", value, defaultValue = "profile", onValueChange, onItemClick, variant = "bordered", showChevron = true, label = "Settings", theme: themeProp, className }: ListGroupProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const uid = React.useId();
  const reduce = Boolean(useReducedMotion());
  const [internal, setInternal] = React.useState(defaultValue);
  const active = selectable === "single" ? (value ?? internal) : undefined;
  const listRef = React.useRef<HTMLUListElement>(null);
  const [focusIdx, setFocusIdx] = React.useState(() => Math.max(0, items.findIndex((i) => i.id === active)));

  const activate = (item: ListGroupItem) => {
    if (item.disabled) return;
    if (selectable === "single") {
      if (value === undefined) setInternal(item.id);
      onValueChange?.(item.id);
    }
    onItemClick?.(item);
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (step || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      let n = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : i;
      // Skip disabled rows.
      for (let k = 0; k < items.length; k++) {
        if (step) n = (n + step + items.length) % items.length;
        if (!items[n].disabled) break;
        if (!step) n = (n + (e.key === "Home" ? 1 : -1) + items.length) % items.length;
      }
      setFocusIdx(n);
      listRef.current?.querySelectorAll<HTMLElement>("[data-lg-row]")[n]?.focus();
    }
  };

  const framed = variant !== "flush";
  const inset = variant === "inset";

  return (
    <ul
      ref={listRef}
      role={selectable === "single" ? "listbox" : "list"}
      aria-label={label}
      className={cn("m-0 flex list-none flex-col p-0", className)}
      style={{ gap: inset ? 4 : 0, padding: inset ? 6 : 0, borderRadius: 12, background: framed ? p.panel : "transparent", border: framed ? `1px solid ${p.border}` : undefined, overflow: "hidden", fontFamily: "var(--font-sans)" }}
    >
      {items.map((item, i) => {
        const on = active === item.id;
        const danger = item.tone === "danger";
        const color = danger ? p.danger : p.text;
        const iconNode =
          typeof item.icon === "string" && item.icon in ICONS ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ICONS[item.icon as ListGroupIcon].map((d) => (
                <path key={d} d={d} />
              ))}
            </svg>
          ) : (
            item.icon
          );
        const inner = (
          <>
            {on && (
              <motion.span layoutId={`${uid}-active`} className="absolute inset-0" style={{ background: p.active, borderRadius: inset ? 11 : 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 40 }}>
                {!inset && <span className="absolute top-2 bottom-2 left-0 rounded-r-full" style={{ width: 3, background: p.bar }} />}
              </motion.span>
            )}
            {iconNode && (
              <span className="relative flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 9, background: danger ? "transparent" : p.icon, color: danger ? p.danger : on ? p.text : p.muted, transition: "color 0.15s ease" }}>
                {iconNode}
              </span>
            )}
            <span className="relative flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
              <span className={cn("truncate text-[14px]", on ? "font-semibold" : "font-medium")} style={{ color }}>
                {item.label}
              </span>
              {item.description && (
                <span className="truncate text-[12.5px]" style={{ color: p.muted }}>
                  {item.description}
                </span>
              )}
            </span>
            {item.badge !== undefined && (
              <span className="relative shrink-0 rounded-full text-[11.5px] font-semibold tabular-nums" style={{ padding: "2px 8px", background: p.badge, color: p.text }}>
                {item.badge}
              </span>
            )}
            {showChevron && !danger && (
              <motion.svg className="relative shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={p.faint} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" variants={{ rest: { x: 0 }, hover: { x: reduce ? 0 : 3 } }} transition={{ type: "spring", stiffness: 500, damping: 26 }}>
                <path d="m9 6 6 6-6 6" />
              </motion.svg>
            )}
          </>
        );
        const rowClass = "group relative flex w-full items-center text-left no-underline outline-none focus-visible:ring-2 focus-visible:ring-inset";
        const rowStyle: React.CSSProperties = {
          gap: 12,
          padding: "11px 14px",
          borderRadius: inset ? 11 : 0,
          borderTop: !inset && i > 0 && framed ? `1px solid ${p.line}` : !framed && i > 0 ? `1px solid ${p.line}` : undefined,
          opacity: item.disabled ? 0.45 : 1,
          cursor: item.disabled ? "not-allowed" : "pointer",
          background: "transparent",
          ["--tw-ring-color" as string]: p.focus,
        };
        const hoverable = !item.disabled && !on ? "hover:bg-[var(--lg-hover)]" : "";
        const style = { ...rowStyle, ["--lg-hover" as string]: p.hover };
        const tab = selectable === "single" ? (i === focusIdx ? 0 : -1) : undefined;
        return (
          <li key={item.id} role={selectable === "single" ? "option" : undefined} aria-selected={selectable === "single" ? on : undefined} aria-disabled={item.disabled || undefined} className="relative">
            {item.href && !item.disabled ? (
              <motion.a data-lg-row="" href={item.href} aria-current={on ? "page" : undefined} initial="rest" whileHover="hover" tabIndex={tab} onClick={() => activate(item)} onKeyDown={(e) => onKey(e, i)} onFocus={() => setFocusIdx(i)} className={cn(rowClass, hoverable)} style={style}>
                {inner}
              </motion.a>
            ) : (
              <motion.button data-lg-row="" type="button" disabled={item.disabled} initial="rest" whileHover={item.disabled ? undefined : "hover"} tabIndex={tab} onClick={() => activate(item)} onKeyDown={(e) => onKey(e, i)} onFocus={() => setFocusIdx(i)} className={cn(rowClass, hoverable, "border-none")} style={style}>
                {inner}
              </motion.button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default ListGroup;
