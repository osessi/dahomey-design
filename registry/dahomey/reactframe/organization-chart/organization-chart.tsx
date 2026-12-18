"use client";

/**
 * Organization Chart, from ReactFrame (https://reactframe.com).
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

export interface OrgNode {
  id: string;
  name: string;
  title?: string;
  /** Photo URL; initials are used when it's missing. */
  image?: string;
  children?: OrgNode[];
}

export interface OrganizationChartProps {
  data?: OrgNode;
  /** Levels open at first (0 = only the top person). */
  defaultDepth?: number;
  /** Called when a person is picked; their chain up to the top is highlighted. */
  onSelect?: (node: OrgNode) => void;
  defaultSelected?: string;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 10%, transparent)", borderOn: "var(--foreground)", line: "color-mix(in srgb, var(--foreground) 16%, transparent)", lineOn: "color-mix(in srgb, var(--foreground) 80%, transparent)", avatar: "color-mix(in srgb, var(--foreground) 8%, transparent)", chip: "var(--surface-2)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
  light: { text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 55%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 12%, transparent)", borderOn: "var(--foreground)", line: "color-mix(in srgb, var(--foreground) 18%, transparent)", lineOn: "color-mix(in srgb, var(--foreground) 75%, transparent)", avatar: "color-mix(in srgb, var(--foreground) 6%, transparent)", chip: "var(--surface-1)", focus: "color-mix(in srgb, var(--foreground) 85%, transparent)" },
};

const DEFAULT_DATA: OrgNode = {
  id: "maya",
  name: "Fatou Hounsa",
  title: "CEO",
  children: [
    {
      id: "leo",
      name: "Jules Adjaho",
      title: "VP Engineering",
      children: [
        { id: "amara", name: "Ibrahim Padonou", title: "Platform lead", children: [{ id: "jun", name: "Léa Hounsa", title: "Engineer" }, { id: "sofia", name: "Moussa Codjia", title: "Engineer" }] },
        { id: "noah", name: "Abdou Fanou", title: "Mobile lead" },
      ],
    },
    { id: "iris", name: "Hugues Akpo", title: "VP Design", children: [{ id: "tom", name: "Landry Padonou", title: "Product designer" }, { id: "lena", name: "Victoire Bello", title: "Brand designer" }] },
    { id: "omar", name: "Fabrice Houngbo", title: "VP Sales", children: [{ id: "ella", name: "Laure Hountondji", title: "Account executive" }] },
  ],
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function pathTo(node: OrgNode, id: string, trail: string[] = []): string[] | null {
  const here = [...trail, node.id];
  if (node.id === id) return here;
  for (const c of node.children ?? []) {
    const found = pathTo(c, id, here);
    if (found) return found;
  }
  return null;
}

function collectOpen(node: OrgNode, depth: number, out: Set<string>) {
  if (depth <= 0 || !node.children?.length) return out;
  out.add(node.id);
  node.children.forEach((c) => collectOpen(c, depth - 1, out));
  return out;
}

const V = 22; // height of each connector drop
const GAP = 20; // space between sibling subtrees; the connector bar spans it

export function OrganizationChart({ data = DEFAULT_DATA, defaultDepth = 2, onSelect, defaultSelected, theme: themeProp, className }: OrganizationChartProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = Boolean(useReducedMotion());
  const [open, setOpen] = React.useState<Set<string>>(() => collectOpen(data, defaultDepth, new Set()));
  const [selected, setSelected] = React.useState<string | null>(defaultSelected ?? null);
  const chain = React.useMemo(() => new Set(selected ? (pathTo(data, selected) ?? []) : []), [data, selected]);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const renderNode = (node: OrgNode, depth: number): React.ReactNode => {
    const kids = node.children ?? [];
    const isOpen = open.has(node.id) && kids.length > 0;
    const on = chain.has(node.id);
    const isSel = selected === node.id;
    return (
      <div className="flex flex-col items-center">
        <div className="relative flex flex-col items-center">
          <button
            type="button"
            onClick={() => {
              setSelected(isSel ? null : node.id);
              if (!isSel) onSelect?.(node);
            }}
            aria-pressed={isSel}
            className="flex cursor-pointer items-center rounded-xl text-left outline-none focus-visible:ring-2"
            style={{ gap: 10, width: 188, padding: "10px 12px", background: p.card, border: `1px solid ${isSel ? p.borderOn : on ? p.lineOn : p.border}`, boxShadow: isSel ? `0 0 0 3px color-mix(in srgb, ${p.borderOn} 14%, transparent)` : "none", transition: "border-color 0.2s ease, box-shadow 0.2s ease", ["--tw-ring-color" as string]: p.focus }}
          >
            <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-full text-[12px] font-semibold" style={{ width: 34, height: 34, background: p.avatar, color: p.text }}>
              {node.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={node.image} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(node.name)
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[13.5px] font-semibold" style={{ color: p.text }}>
                {node.name}
              </span>
              {node.title && (
                <span className="truncate text-[12px]" style={{ color: p.muted }}>
                  {node.title}
                </span>
              )}
            </span>
          </button>
          {kids.length > 0 && (
            <button
              type="button"
              onClick={() => toggle(node.id)}
              aria-expanded={isOpen}
              aria-label={`${isOpen ? "Hide" : "Show"} ${kids.length} ${kids.length === 1 ? "report" : "reports"} of ${node.name}`}
              className="absolute -bottom-[11px] z-10 flex cursor-pointer items-center justify-center rounded-full text-[11px] font-semibold tabular-nums outline-none focus-visible:ring-2"
              style={{ minWidth: 22, height: 22, padding: "0 6px", gap: 3, background: p.chip, border: `1px solid ${isOpen ? p.line : p.border}`, color: p.muted, ["--tw-ring-color" as string]: p.focus }}
            >
              {isOpen ? (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 12h12" />
                </svg>
              ) : (
                kids.length
              )}
            </button>
          )}
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div key="kids" className="flex flex-col items-center" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10, transition: { duration: reduce ? 0 : 0.15 } }} transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}>
              {/* Drop from the parent to the bar. */}
              <motion.span aria-hidden="true" className="block origin-top" style={{ width: 1, height: V, background: kids.some((k) => chain.has(k.id)) ? p.lineOn : p.line }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reduce ? 0 : 0.2 }} />
              <div className="flex items-start" style={{ gap: GAP }} role="group" aria-label={`Reports of ${node.name}`}>
                {kids.map((kid, i) => {
                  const first = i === 0;
                  const last = i === kids.length - 1;
                  const lit = chain.has(kid.id);
                  const line = (onPath: boolean) => (onPath ? p.lineOn : p.line);
                  return (
                    <div key={kid.id} className="relative flex flex-col items-center" style={{ paddingTop: V }}>
                      {/* Bar halves to the siblings on each side, with rounded elbows at the ends. */}
                      {kids.length > 1 && !first && <span aria-hidden="true" className="absolute top-0" style={{ left: -GAP / 2, width: `calc(50% + ${GAP / 2}px)`, height: V, borderTop: `1px solid ${line(false)}`, borderRight: last ? `1px solid ${line(lit)}` : undefined, borderTopRightRadius: last ? 12 : 0 }} />}
                      {kids.length > 1 && !last && <span aria-hidden="true" className="absolute top-0" style={{ right: -GAP / 2, width: `calc(50% + ${GAP / 2}px)`, height: V, borderTop: `1px solid ${line(false)}`, borderLeft: first ? `1px solid ${line(lit)}` : undefined, borderTopLeftRadius: first ? 12 : 0 }} />}
                      {(kids.length === 1 || (!first && !last)) && <span aria-hidden="true" className="absolute top-0 left-1/2" style={{ width: 1, height: V, background: line(lit) }} />}
                      {renderNode(kid, depth + 1)}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className={cn("w-full overflow-x-auto", className)} style={{ fontFamily: "var(--font-sans)", padding: "4px 0 16px" }} role="region" aria-label={`Organization chart for ${data.name}`}>
      <div className="mx-auto w-max px-2">{renderNode(data, 0)}</div>
    </div>
  );
}

export default OrganizationChart;
