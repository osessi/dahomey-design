"use client";

/**
 * Branching Logic Explorer, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type BranchTone = "positive" | "warning" | "critical" | "neutral";

export interface BranchNode {
  id: string;
  label: string;
  /** The answer that leads here, e.g. "Yes". */
  answer?: string;
  /** Share of all cases that reach this node, from 0 to 100. */
  share?: number;
  /** Colours the dot on an outcome. */
  tone?: BranchTone;
  /** One line about an outcome. */
  note?: string;
  /** Leave empty on an outcome. */
  children?: BranchNode[];
}

export interface BranchingLogicExplorerProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  subtitle?: string;
  tree?: BranchNode;
  /** The id of the node that starts selected. */
  defaultSelected?: string;
  /** Fires when an outcome is reached. */
  onOutcome?: (node: BranchNode) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const NODE_H = 52;
const PITCH = 62;
const ACCENT = "var(--brand-2)";
const WIRE = 1.5;

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    node: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    wireHover: "color-mix(in srgb, var(--foreground) 28%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    picked: "color-mix(in srgb, var(--brand-2) 14%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    node: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    wire: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    wireHover: "color-mix(in srgb, var(--foreground) 32%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    picked: "color-mix(in srgb, var(--brand-2) 10%, transparent)",
  },
};

const TONES: Record<BranchTone, string> = {
  positive: "var(--brand-3)",
  warning: "var(--primary)",
  critical: "var(--destructive)",
  neutral: "var(--muted-foreground)",
};

const DEFAULT_TREE: BranchNode = {
  id: "age",
  label: "Order older than 30 days?",
  share: 100,
  children: [
    {
      id: "shipped",
      answer: "No",
      label: "Has it shipped?",
      share: 72,
      children: [
        {
          id: "cancel",
          answer: "No",
          label: "Cancel and refund",
          share: 28,
          tone: "positive",
          note: "Stopped at the warehouse and refunded in a minute.",
        },
        {
          id: "value",
          answer: "Yes",
          label: "Order under $100?",
          share: 44,
          children: [
            {
              id: "instant",
              answer: "Yes",
              label: "Instant refund",
              share: 31,
              tone: "positive",
              note: "Refunded straight away, no return needed.",
            },
            {
              id: "agent",
              answer: "No",
              label: "Send to an agent",
              share: 13,
              tone: "warning",
              note: "Goes to the support queue with the order attached.",
            },
          ],
        },
      ],
    },
    {
      id: "plan",
      answer: "Yes",
      label: "On a paid plan?",
      share: 28,
      children: [
        {
          id: "history",
          answer: "Yes",
          label: "Over 2 refunds this year?",
          share: 11,
          children: [
            {
              id: "credit",
              answer: "No",
              label: "Offer store credit",
              share: 8,
              tone: "neutral",
              note: "Credit lands on the account for the next order.",
            },
            {
              id: "fraud",
              answer: "Yes",
              label: "Flag for review",
              share: 3,
              tone: "critical",
              note: "Held until the trust team has looked at it.",
            },
          ],
        },
        {
          id: "decline",
          answer: "No",
          label: "Decline with a reason",
          share: 17,
          tone: "neutral",
          note: "Sends the policy and a link to contact support.",
        },
      ],
    },
  ],
};

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens and fractional positions. */
function Dot({ size, color }: { size: number; color: string }) {
  const r = size / 2;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0"
    >
      <circle
        cx={r}
        cy={r}
        r={r}
        className="motion-safe:transition-[fill] motion-safe:duration-200"
        style={{ fill: color }}
      />
    </svg>
  );
}

interface Placed {
  node: BranchNode;
  parent: string | null;
  depth: number;
  col: number;
  row: number;
  path: string[];
}

/** Outcomes share the last column, and every question sits level with the middle of its answers. */
function placeTree(root: BranchNode) {
  const placed: Placed[] = [];
  const depthOf = (n: BranchNode): number =>
    n.children?.length ? 1 + Math.max(...n.children.map(depthOf)) : 0;
  const last = depthOf(root);
  let nextRow = 0;
  const walk = (
    node: BranchNode,
    depth: number,
    parent: string | null,
    path: string[],
  ): number => {
    const own = [...path, node.id];
    const entry: Placed = { node, parent, depth, col: depth, row: 0, path: own };
    placed.push(entry);
    if (!node.children?.length) {
      entry.col = last;
      entry.row = nextRow;
      nextRow += 1;
      return entry.row;
    }
    const rows = node.children.map((c) => walk(c, depth + 1, node.id, own));
    entry.row = (rows[0] + rows[rows.length - 1]) / 2;
    return entry.row;
  };
  walk(root, 0, null, []);
  return { placed, columns: last + 1, rows: nextRow };
}

/** Keeps the map at its real pixel width, so the wires never stretch with the card. */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function BranchingLogicExplorer({
  theme: themeProp,
  title = "Refund routing",
  subtitle = "Follow a request through the rules to see where it ends up.",
  tree = DEFAULT_TREE,
  defaultSelected = "instant",
  onOutcome,
  className,
  style,
  ...rest
}: BranchingLogicExplorerProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const { placed, columns, rows } = React.useMemo(() => placeTree(tree), [tree]);
  const byId = React.useMemo(
    () => new Map(placed.map((p) => [p.node.id, p])),
    [placed],
  );
  const [selected, setSelected] = React.useState(
    byId.has(defaultSelected) ? defaultSelected : tree.id,
  );
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [mapRef, width] = useWidth<HTMLDivElement>(860);
  const buttons = React.useRef(new Map<string, HTMLButtonElement>());

  const current = byId.get(selected) ?? placed[0];
  const path = current.path;
  const preview = hovered ? (byId.get(hovered)?.path ?? []) : [];
  const isOutcome = !current.node.children?.length;
  const tone = TONES[current.node.tone ?? "neutral"];

  const nodeW = Math.min(196, Math.floor((width - (columns - 1) * 44) / columns));
  const step = columns > 1 ? (width - nodeW) / (columns - 1) : 0;
  const xOf = (p: Placed) => Math.round(p.col * step);
  const yOf = (p: Placed) => Math.round(p.row * PITCH);
  const mapH = (rows - 1) * PITCH + NODE_H;

  const pick = (id: string) => {
    setSelected(id);
    const next = byId.get(id);
    if (next && !next.node.children?.length) onOutcome?.(next.node);
  };

  // Arrow keys walk the map the way it looks: left to the question, right to its first answer.
  const onKeyDown = (e: React.KeyboardEvent, p: Placed) => {
    const siblings = p.parent ? (byId.get(p.parent)?.node.children ?? []) : [];
    const at = siblings.findIndex((s) => s.id === p.node.id);
    const target =
      e.key === "ArrowLeft"
        ? p.parent
        : e.key === "ArrowRight"
          ? p.node.children?.[0]?.id
          : e.key === "ArrowDown"
            ? siblings[at + 1]?.id
            : e.key === "ArrowUp"
              ? siblings[at - 1]?.id
              : undefined;
    if (!target) return;
    e.preventDefault();
    buttons.current.get(target)?.focus();
  };

  return (
    <section
      aria-label={title}
      className={`@container w-full rounded-xl border ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <header className="flex items-start justify-between gap-4 p-5 pb-4 @2xl:p-6 @2xl:pb-5">
        <div className="min-w-0">
          <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.018em]">
            {title}
          </h3>
          <p
            className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            {subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelected(tree.id)}
          disabled={selected === tree.id}
          className="h-8 shrink-0 cursor-pointer rounded-full border-0 px-3.5 text-[13px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2 disabled:cursor-default"
          style={{
            background: c.chip,
            color: selected === tree.id ? c.faint : c.soft,
          }}
        >
          Start over
        </button>
      </header>

      {/* Wide cards get the whole map. */}
      <div className="hidden px-6 pb-5 @2xl:block">
        <div ref={mapRef} className="relative w-full" style={{ height: mapH }}>
          <svg
            aria-hidden="true"
            width={width}
            height={mapH}
            className="absolute inset-0 block"
            fill="none"
          >
            {placed.map((p) => {
              if (!p.parent) return null;
              const from = byId.get(p.parent);
              if (!from) return null;
              const x1 = xOf(from) + nodeW;
              const y1 = yOf(from) + NODE_H / 2;
              const x2 = xOf(p);
              const y2 = yOf(p) + NODE_H / 2;
              const mid = x1 + Math.min(44, (x2 - x1) / 2);
              const d = `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${Math.min(x1 + 88, x2)} ${y2} L${x2} ${y2}`;
              const lit = path.includes(p.node.id);
              return (
                <g key={p.node.id}>
                  <path
                    d={d}
                    strokeWidth={WIRE}
                    stroke={preview.includes(p.node.id) ? c.wireHover : c.wire}
                    className="motion-safe:transition-[stroke] motion-safe:duration-150"
                  />
                  <path
                    d={d}
                    pathLength={1}
                    stroke={ACCENT}
                    strokeWidth={WIRE}
                    strokeDasharray="1 1"
                    strokeDashoffset={lit ? 0 : 1}
                    className="motion-safe:transition-[stroke-dashoffset]"
                    style={{
                      transitionDuration: lit ? "260ms" : "140ms",
                      transitionDelay: lit ? `${(p.depth - 1) * 170}ms` : "0ms",
                    }}
                  />
                </g>
              );
            })}
          </svg>
          {placed.map((p) => {
            const on = path.includes(p.node.id);
            const end = selected === p.node.id;
            const outcome = !p.node.children?.length;
            return (
              <button
                key={p.node.id}
                ref={(el) => {
                  if (el) buttons.current.set(p.node.id, el);
                  else buttons.current.delete(p.node.id);
                }}
                type="button"
                data-node={p.node.id}
                aria-pressed={on}
                onClick={() => pick(p.node.id)}
                onKeyDown={(e) => onKeyDown(e, p)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHovered(p.node.id);
                }}
                onPointerLeave={() => setHovered(null)}
                className="absolute flex cursor-pointer flex-col justify-center rounded-lg border px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-2 motion-safe:transition-colors motion-safe:duration-200"
                style={{
                  left: xOf(p),
                  top: yOf(p),
                  width: nodeW,
                  height: NODE_H,
                  background: end ? c.picked : c.node,
                  borderColor: on ? ACCENT : c.border,
                }}
              >
                <span
                  className="flex items-center justify-between gap-2 text-[11px] leading-[14px] tracking-[-0.005em] tabular-nums"
                  style={{ color: c.faint }}
                >
                  <span>{p.node.answer ?? "Start"}</span>
                  <span>{p.node.share ?? 0}%</span>
                </span>
                <span
                  className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.011em]"
                  style={{ color: on ? c.text : c.soft }}
                >
                  {outcome && (
                    <Dot size={6} color={TONES[p.node.tone ?? "neutral"]} />
                  )}
                  <span className="truncate">{p.node.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Narrow cards ask one question at a time. Every step shares one cell, so the card keeps its height. */}
      <div className="grid px-5 pb-4 @2xl:hidden">
        {placed.map((p) => {
          const active = selected === p.node.id;
          const trail = p.path
            .slice(1)
            .map((id) => byId.get(id)?.node.answer)
            .join(" / ");
          return (
            <div
              key={p.node.id}
              className={`[grid-area:1/1] ${active ? "" : "invisible"}`}
              aria-hidden={!active}
            >
              <p
                className="m-0 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                style={{ color: c.faint }}
              >
                {trail || "Start"}
              </p>
              <p className="m-0 mt-1.5 flex items-center gap-2 text-[17px] leading-[24px] font-[590] tracking-[-0.016em]">
                {!p.node.children?.length && (
                  <Dot size={8} color={TONES[p.node.tone ?? "neutral"]} />
                )}
                {p.node.label}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                {p.node.children?.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    tabIndex={active ? 0 : -1}
                    onClick={() => pick(child.id)}
                    className="flex h-11 cursor-pointer items-center justify-between rounded-lg border px-3.5 text-[13px] font-[510] tracking-[-0.011em] outline-none focus-visible:ring-2 focus-visible:ring-brand-2"
                    style={{
                      background: c.node,
                      borderColor: c.border,
                      color: c.text,
                    }}
                  >
                    <span>{child.answer}</span>
                    <span className="tabular-nums" style={{ color: c.faint }}>
                      {child.share ?? 0}%
                    </span>
                  </button>
                ))}
                {!p.node.children?.length && (
                  <p
                    className="m-0 text-[13px] leading-[20px] tracking-[-0.011em]"
                    style={{ color: c.sub }}
                  >
                    {p.node.note}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <footer
        aria-live="polite"
        className="flex h-[52px] items-center justify-between gap-4 border-t px-5 @2xl:px-6"
        style={{ borderColor: c.border }}
      >
        <p className="m-0 flex min-w-0 items-center gap-2 text-[13px] leading-[20px] font-[510] tracking-[-0.011em]">
          <Dot size={8} color={isOutcome ? tone : c.faint} />
          <span className="truncate @2xl:hidden">
            {isOutcome ? "Outcome reached" : "Pick an answer to continue"}
          </span>
          <span className="hidden truncate @2xl:inline">
            {isOutcome ? current.node.label : "Pick an answer to continue"}
          </span>
          {isOutcome && current.node.note && (
            <span
              className="hidden truncate font-normal @2xl:inline"
              style={{ color: c.sub }}
            >
              {current.node.note}
            </span>
          )}
        </p>
        <p
          className="m-0 shrink-0 text-[13px] leading-[20px] tracking-[-0.011em] tabular-nums"
          style={{ color: c.sub }}
        >
          {current.node.share ?? 0}% of cases
        </p>
      </footer>
    </section>
  );
}
