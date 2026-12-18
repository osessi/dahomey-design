"use client";

/**
 * Contextual Hints Panel, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export interface PanelHint {
  id: string;
  title: string;
  body: string;
  /** A keyboard shortcut to show, e.g. "⌘K". */
  shortcut?: string;
}

export interface HintContext {
  id: string;
  label: string;
  hints: PanelHint[];
}

export interface ContextualHintsPanelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  contexts?: HintContext[];
  /** Which context to show. Leave out to let people switch with pills. */
  context?: string;
  /** Ids of hints already learned. */
  defaultLearned?: string[];
  onLearn?: (hint: PanelHint) => void;
  onHide?: () => void;
}

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const GREEN = "var(--brand-3)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";

const PALETTES = {
  dark: {
    card: "var(--surface-1)",
    item: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    key: "color-mix(in srgb, var(--foreground) 8%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    item: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    track: "color-mix(in srgb, var(--foreground) 10%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    key: "color-mix(in srgb, var(--foreground) 7%, transparent)",
  },
};

const DEFAULT_CONTEXTS: HintContext[] = [
  {
    id: "subject",
    label: "Subject",
    hints: [
      {
        id: "short",
        title: "Keep it under 40 characters",
        body: "Longer subjects get cut off on phones, where most people read.",
      },
      {
        id: "name",
        title: "Add a first name",
        body: "Type a slash to drop in fields such as a reader's name.",
        shortcut: "/",
      },
    ],
  },
  {
    id: "audience",
    label: "Audience",
    hints: [
      {
        id: "segment",
        title: "Start with a saved segment",
        body: "Segments stay up to date as people join and leave.",
      },
      {
        id: "exclude",
        title: "Leave out recent buyers",
        body: "Anyone who bought this week usually doesn't want an offer.",
      },
    ],
  },
  {
    id: "schedule",
    label: "Schedule",
    hints: [
      {
        id: "timezone",
        title: "Send in each reader's time zone",
        body: "It lands at 9am for everyone, instead of 3am for some.",
      },
      {
        id: "test",
        title: "Send yourself a test first",
        body: "It takes a moment and catches broken links.",
        shortcut: "⌘T",
      },
    ],
  },
];

function Check({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      className="block shrink-0"
    >
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ContextualHintsPanel({
  theme: themeProp,
  title = "Tips for this step",
  contexts = DEFAULT_CONTEXTS,
  context,
  defaultLearned = [],
  onLearn,
  onHide,
  className,
  style,
  ...rest
}: ContextualHintsPanelProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [own, setOwn] = React.useState(contexts[0]?.id ?? "");
  const [learned, setLearned] = React.useState(defaultLearned);
  const [hidden, setHidden] = React.useState(false);

  const activeId = context ?? own;
  const all = contexts.flatMap((x) => x.hints);
  const done = all.filter((h) => learned.includes(h.id)).length;
  const share = all.length ? done / all.length : 0;

  const toggle = (hint: PanelHint) => {
    const isDone = learned.includes(hint.id);
    setLearned((prev) =>
      isDone ? prev.filter((id) => id !== hint.id) : [...prev, hint.id],
    );
    if (!isDone) onLearn?.(hint);
  };

  const hide = () => {
    setHidden(true);
    onHide?.();
  };

  return (
    <section
      aria-label={title}
      className={`grid w-full rounded-xl border ${className ?? ""}`}
      style={{
        gridTemplateColumns: "minmax(0, 1fr)",
        background: c.card,
        borderColor: c.border,
        color: c.text,
        fontFamily: FONT,
        ...style,
      }}
      {...rest}
    >
      {/* Hiding swaps to a small note in the same cell, so the layout around it stays put. */}
      <div
        aria-hidden={hidden}
        inert={hidden}
        className={`flex min-w-0 flex-col p-4 [grid-area:1/1] ${hidden ? "invisible" : "visible"}`}
      >
        <header>
          <div className="flex items-start justify-between gap-3">
            <h3 className="m-0 text-[15px] leading-[22px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <span
              aria-live="polite"
              className="shrink-0 text-[12.5px] leading-[22px] tracking-[-0.008em] tabular-nums"
              style={{ color: c.sub }}
            >
              {done} of {all.length} learned
            </span>
          </div>
          <svg
            aria-hidden="true"
            width="100%"
            height="4"
            className="mt-2 block"
          >
            <rect width="100%" height="4" rx="2" fill={c.track} />
            <rect
              width={`${share * 100}%`}
              height="4"
              rx="2"
              fill={ACCENT}
              className="motion-safe:transition-[width] motion-safe:duration-300"
            />
          </svg>
        </header>

        {context === undefined && (
          <div
            role="group"
            aria-label="Topic"
            className="mt-3 flex flex-wrap gap-1"
          >
            {contexts.map((x) => {
              const on = x.id === activeId;
              return (
                <button
                  key={x.id}
                  type="button"
                  data-context={x.id}
                  aria-pressed={on}
                  onClick={() => setOwn(x.id)}
                  className={`h-7 cursor-pointer rounded-full border-0 px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                  style={{
                    background: on ? c.chip : "transparent",
                    color: on ? c.text : c.sub,
                  }}
                >
                  {x.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Every context shares one cell, so moving between fields never resizes the panel. */}
        <div
          aria-live="polite"
          className="mt-3 grid flex-1"
          style={{ gridTemplateColumns: "minmax(0, 1fr)" }}
        >
          {contexts.map((x) => {
            const on = x.id === activeId;
            return (
              <ul
                key={x.id}
                aria-hidden={!on}
                inert={!on}
                className={`m-0 flex list-none flex-col gap-2 p-0 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-200 ${on ? "visible opacity-100" : "invisible opacity-0"}`}
              >
                {x.hints.map((hint) => {
                  const isDone = learned.includes(hint.id);
                  return (
                    <li
                      key={hint.id}
                      data-hint={hint.id}
                      className="rounded-xl p-3 motion-safe:transition-opacity motion-safe:duration-200"
                      style={{
                        background: c.item,
                        opacity: isDone ? 0.6 : 1,
                      }}
                    >
                      <p className="m-0 flex items-start justify-between gap-2 text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
                        <span className="min-w-0">{hint.title}</span>
                        {hint.shortcut && (
                          <kbd
                            className="flex h-5 shrink-0 items-center rounded px-1.5 text-[11.5px] leading-[14px] font-[510]"
                            style={{
                              fontFamily: "inherit",
                              background: c.key,
                              color: c.soft,
                            }}
                          >
                            {hint.shortcut}
                          </kbd>
                        )}
                      </p>
                      <p
                        className="m-0 mt-0.5 text-[12.5px] leading-[18px] tracking-[-0.008em]"
                        style={{ color: c.sub }}
                      >
                        {hint.body}
                      </p>
                      <button
                        type="button"
                        data-learn={hint.id}
                        aria-pressed={isDone}
                        onClick={() => toggle(hint)}
                        className={`mt-2 flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] ${RING}`}
                        style={{
                          background: c.chip,
                          color: isDone ? GREEN : c.soft,
                        }}
                      >
                        {isDone && <Check color={GREEN} />}
                        {isDone ? "Learned" : "Got it"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            );
          })}
        </div>

        <button
          type="button"
          data-hide=""
          onClick={hide}
          className={`mt-3 h-7 cursor-pointer self-start rounded-full border-0 bg-transparent px-1 text-[12.5px] leading-[18px] tracking-[-0.008em] ${RING}`}
          style={{ color: c.faint }}
        >
          Hide tips
        </button>
      </div>

      <div
        aria-hidden={!hidden}
        inert={!hidden}
        className={`flex min-w-0 flex-col items-center justify-center p-4 text-center [grid-area:1/1] ${hidden ? "visible" : "invisible"}`}
      >
        <p
          className="m-0 text-[13px] leading-[20px] tracking-[-0.011em]"
          style={{ color: c.sub }}
        >
          Tips are hidden
        </p>
        <button
          type="button"
          data-show=""
          onClick={() => setHidden(false)}
          className={`mt-2 h-8 cursor-pointer rounded-full border-0 px-3.5 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] ${RING}`}
          style={{ background: c.chip, color: c.soft }}
        >
          Show tips
        </button>
      </div>
    </section>
  );
}
