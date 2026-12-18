"use client";

/**
 * Pending Choices Tray, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface PendingOption {
  id: string;
  label: string;
  /** Shown as the main button. */
  primary?: boolean;
  /** Past tense for the footer, e.g. "Merged". */
  done?: string;
}

export interface PendingChoice {
  id: string;
  /** A short tag, e.g. "Duplicate". */
  kind: string;
  question: string;
  context?: string;
  /** Short deadline, e.g. "Due today". */
  due?: string;
  options: PendingOption[];
}

export interface PendingChoicesTrayProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  items?: PendingChoice[];
  emptyTitle?: string;
  emptyText?: string;
  onChoose?: (item: PendingChoice, option: PendingOption) => void;
  onUndo?: (item: PendingChoice) => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const PEEK = 10;

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    item: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    edge: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 6%, transparent)",
    key: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    keyOnBtn: "color-mix(in srgb, var(--foreground) 10%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    item: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    edge: "color-mix(in srgb, var(--foreground) 12%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    key: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    btn: "var(--foreground)",
    btnText: "var(--background)",
    keyOnBtn: "rgba(255,255,255,0.16)",
  },
};

const DEFAULT_ITEMS: PendingChoice[] = [
  {
    id: "merge",
    kind: "Duplicate",
    question: "Merge these two contacts?",
    context: "Same email and company, created a day apart.",
    due: "Due today",
    options: [
      { id: "merge", label: "Merge", primary: true, done: "Merged contacts" },
      { id: "keep", label: "Keep both", done: "Kept both contacts" },
    ],
  },
  {
    id: "renew",
    kind: "Renewal",
    question: "Renew the design tool for 12 seats?",
    context: "Three seats haven't been used in 60 days.",
    due: "Due Friday",
    options: [
      { id: "nine", label: "Renew 9", primary: true, done: "Renewed 9 seats" },
      { id: "twelve", label: "Renew 12", done: "Renewed 12 seats" },
      { id: "stop", label: "Cancel", done: "Cancelled the renewal" },
    ],
  },
  {
    id: "date",
    kind: "Schedule",
    question: "Move the launch to 12 March?",
    context: "QA asked for three more days.",
    due: "Due Monday",
    options: [
      { id: "move", label: "Move it", primary: true, done: "Moved the launch" },
      { id: "hold", label: "Keep the date", done: "Kept the date" },
    ],
  },
  {
    id: "access",
    kind: "Access",
    question: "Give Sam billing access for a week?",
    context: "Needed to close the quarter.",
    due: "Due Tuesday",
    options: [
      { id: "yes", label: "Allow", primary: true, done: "Allowed billing access" },
      { id: "no", label: "Decline", done: "Declined billing access" },
    ],
  },
];

/** Drawn as SVG, because a tiny border-radius circle turns lumpy on 1x screens. */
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
      <circle cx={r} cy={r} r={r} style={{ fill: color }} />
    </svg>
  );
}

interface Decision {
  id: string;
  done: string;
}

export function PendingChoicesTray({
  theme: themeProp,
  title = "Waiting on you",
  items = DEFAULT_ITEMS,
  emptyTitle = "All clear",
  emptyText = "Nothing needs a decision right now.",
  onChoose,
  onUndo,
  className,
  style,
  ...rest
}: PendingChoicesTrayProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [queue, setQueue] = React.useState(() => items.map((i) => i.id));
  const [history, setHistory] = React.useState<Decision[]>([]);
  const front = items.find((i) => i.id === queue[0]);
  const lastDone = history[history.length - 1];

  const choose = (item: PendingChoice, option: PendingOption) => {
    setQueue((q) => q.filter((id) => id !== item.id));
    setHistory((h) => [
      ...h,
      { id: item.id, done: option.done ?? option.label },
    ]);
    onChoose?.(item, option);
  };

  const skip = () => {
    setQueue((q) => (q.length > 1 ? [...q.slice(1), q[0]] : q));
  };

  const undo = () => {
    if (!lastDone) return;
    setHistory((h) => h.slice(0, -1));
    setQueue((q) => [lastDone.id, ...q]);
    const item = items.find((i) => i.id === lastDone.id);
    if (item) onUndo?.(item);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const pick = front?.options[Number(e.key) - 1];
    if (front && pick) {
      e.preventDefault();
      choose(front, pick);
    } else if (e.key === "s") {
      skip();
    } else if (e.key === "u") {
      undo();
    }
  };

  return (
    <section
      aria-label={title}
      onKeyDown={onKeyDown}
      className={`w-full rounded-xl border ${className ?? ""}`}
      style={{
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      <header className="p-5 pb-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="m-0 text-[16px] leading-[22px] font-[590] tracking-[-0.014em]">
            {title}
          </h3>
          <span
            aria-live="polite"
            className="text-[12.5px] leading-[18px] tracking-[-0.008em] tabular-nums"
            style={{ color: c.sub }}
          >
            {queue.length} of {items.length} left
          </span>
        </div>
        <div aria-hidden="true" className="mt-3 flex gap-1">
          {items.map((item, i) => (
            <span
              key={item.id}
              className="h-1 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-300"
              style={{ background: i < history.length ? ACCENT : c.track }}
            />
          ))}
        </div>
      </header>

      {/* Every card shares one cell, so the tallest sets the height and nothing jumps. */}
      <div className="grid px-5" style={{ paddingBottom: PEEK * 2 }}>
        {items.map((item) => {
          const depth = queue.indexOf(item.id);
          const gone = depth < 0;
          const isFront = depth === 0;
          return (
            <article
              key={item.id}
              data-choice={item.id}
              aria-hidden={!isFront}
              inert={!isFront}
              className="flex origin-bottom flex-col rounded-xl border p-4 [grid-area:1/1] motion-safe:transition-[transform,opacity,visibility] motion-safe:duration-300"
              style={{
                background: c.item,
                borderColor: c.edge,
                zIndex: gone ? 20 : 10 - depth,
                visibility: gone || depth > 2 ? "hidden" : "visible",
                opacity: gone ? 0 : 1,
                transform: gone
                  ? "translateY(-14px) scale(1.02)"
                  : `translateY(${depth * PEEK}px) scale(${1 - depth * 0.04})`,
              }}
            >
              <div
                className="flex items-center justify-between gap-3 text-[12px] leading-[16px] tracking-[-0.005em]"
                style={{ color: c.faint }}
              >
                <span>{item.kind}</span>
                <span>{item.due}</span>
              </div>
              <p className="m-0 mt-2 text-[15px] leading-[22px] font-[510] tracking-[-0.012em]">
                {item.question}
              </p>
              <p
                className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
                style={{ color: c.sub }}
              >
                {item.context}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {item.options.map((option, i) => (
                  <button
                    key={option.id}
                    type="button"
                    data-option={option.id}
                    onClick={() => choose(item, option)}
                    className={`flex h-8 cursor-pointer items-center gap-2 rounded-full border-0 pr-2 pl-3.5 [@media(hover:none)]:pr-3.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
                    style={{
                      background: option.primary ? c.btn : c.chip,
                      color: option.primary ? c.btnText : c.soft,
                    }}
                  >
                    {option.label}
                    <kbd
                      className="flex size-5 items-center justify-center rounded-full text-[11px] leading-[14px] font-[510] tabular-nums [@media(hover:none)]:hidden"
                      style={{
                        fontFamily: "inherit",
                        background: option.primary ? c.keyOnBtn : c.key,
                      }}
                    >
                      {i + 1}
                    </kbd>
                  </button>
                ))}
              </div>
            </article>
          );
        })}

        <div
          aria-live="polite"
          className={`flex flex-col items-center justify-center text-center [grid-area:1/1] motion-safe:transition-[opacity,visibility] motion-safe:duration-300 ${queue.length ? "invisible opacity-0" : "visible opacity-100"}`}
        >
          <Dot size={8} color={GREEN} />
          <p className="m-0 mt-3 text-[15px] leading-[22px] font-[510] tracking-[-0.012em]">
            {emptyTitle}
          </p>
          <p
            className="m-0 mt-0.5 text-[13px] leading-[20px] tracking-[-0.011em]"
            style={{ color: c.sub }}
          >
            {emptyText}
          </p>
        </div>
      </div>

      <footer
        className="flex h-[52px] items-center justify-between gap-3 border-t px-5"
        style={{ borderColor: c.border }}
      >
        <p
          aria-live="polite"
          className="m-0 min-w-0 truncate text-[12.5px] leading-[18px] tracking-[-0.008em]"
          style={{ color: c.sub }}
        >
          {lastDone ? (
            lastDone.done
          ) : (
            <>
              <span className="[@media(hover:none)]:hidden">
                Press a number to choose
              </span>
              <span className="hidden [@media(hover:none)]:inline">
                Pick one to continue
              </span>
            </>
          )}
        </p>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={skip}
            disabled={queue.length < 2}
            className={`h-7 cursor-pointer rounded-full border-0 bg-transparent px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] disabled:cursor-default ${RING}`}
            style={{ color: queue.length < 2 ? c.faint : c.soft }}
          >
            Skip
          </button>
          <button
            type="button"
            data-undo=""
            onClick={undo}
            disabled={!lastDone}
            className={`h-7 cursor-pointer rounded-full border-0 bg-transparent px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] disabled:cursor-default ${RING}`}
            style={{ color: lastDone ? c.soft : c.faint }}
          >
            Undo
          </button>
        </div>
      </footer>
    </section>
  );
}
