"use client";

/**
 * Bot Message Tray, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";

export type BotMessageKind = "question" | "update";

export interface BotMessage {
  id: string;
  bot: string;
  role: string;
  /** Short time, e.g. "14:32". */
  time: string;
  kind: BotMessageKind;
  text: string;
  /** One-tap answers. */
  replies?: string[];
  /** What the bot says once you've answered. */
  ack?: string;
}

export interface BotMessageTrayProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "title"
> {
  theme?: "dark" | "light";
  title?: string;
  messages?: BotMessage[];
  onReply?: (message: BotMessage, text: string) => void;
}

type Filter = "all" | BotMessageKind;

const FONT =
  '"Inter Variable", Inter, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif';
const ACCENT = "var(--brand-2)";
const ORANGE = "var(--primary)";
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-brand-2";
const ROW = 64;

const PALETTES = {
  dark: {
    card: "var(--background)",
    tile: "var(--surface-2)",
    bubble: "var(--surface-2)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 5%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 3%, transparent)",
  },
  light: {
    card: "var(--surface-1)",
    tile: "var(--background)",
    bubble: "var(--background)",
    border: "color-mix(in srgb, var(--foreground) 8%, transparent)",
    text: "var(--foreground)",
    soft: "var(--foreground)",
    sub: "var(--muted-foreground)",
    faint: "var(--muted-foreground)",
    chip: "color-mix(in srgb, var(--foreground) 4%, transparent)",
    hover: "color-mix(in srgb, var(--foreground) 2%, transparent)",
  },
};

const DEFAULT_MESSAGES: BotMessage[] = [
  {
    id: "patch",
    bot: "Patch",
    role: "Code",
    time: "14:32",
    kind: "question",
    text: "I can't reach staging. Should I run the migration on the test database instead?",
    replies: ["Yes, use the test database", "No, wait for staging"],
    ack: "Got it. I'll carry on and tell you when it's done.",
  },
  {
    id: "tally",
    bot: "Tally",
    role: "Finance",
    time: "14:05",
    kind: "question",
    text: "Invoice 2041 is $12 higher than the order. Pay it, or ask the supplier first?",
    replies: ["Ask the supplier", "Pay it"],
    ack: "Understood. I've noted that on the invoice.",
  },
  {
    id: "aria",
    bot: "Aria",
    role: "Writer",
    time: "13:48",
    kind: "update",
    text: "The March release notes are ready for you to read.",
  },
  {
    id: "sift",
    bot: "Sift",
    role: "Support",
    time: "12:20",
    kind: "question",
    text: "A customer asked for a refund outside the 30 days. Should I make an exception?",
    replies: ["Make an exception", "Decline politely"],
    ack: "Thanks. I'll reply to them now.",
  },
  {
    id: "relay",
    bot: "Relay",
    role: "Operations",
    time: "11:02",
    kind: "update",
    text: "The warehouse sync finished. All 214 products are up to date.",
  },
];

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "question", label: "Questions" },
  { id: "update", label: "Updates" },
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

export function BotMessageTray({
  theme: themeProp,
  title = "Messages from bots",
  messages = DEFAULT_MESSAGES,
  onReply,
  className,
  style,
  ...rest
}: BotMessageTrayProps) {
  const theme = useMode(themeProp);
  const c = PALETTES[theme];
  const [filter, setFilter] = React.useState<Filter>("all");
  const [opened, setOpened] = React.useState(false);
  const [current, setCurrent] = React.useState(messages[0]?.id ?? "");
  const [replied, setReplied] = React.useState<Record<string, string>>({});
  const [acked, setAcked] = React.useState<string[]>([]);
  const [seen, setSeen] = React.useState<string[]>([]);
  const [draft, setDraft] = React.useState("");
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => {
    const running = timers.current;
    return () => running.forEach((t) => window.clearTimeout(t));
  }, []);

  const waiting = messages.filter(
    (m) => m.kind === "question" && !replied[m.id],
  ).length;
  const count = (id: Filter) =>
    id === "all"
      ? messages.length
      : messages.filter((m) => m.kind === id).length;
  const shown = messages.filter((m) => filter === "all" || m.kind === filter);
  const message = messages.find((m) => m.id === current);

  const open = (id: string) => {
    setCurrent(id);
    setOpened(true);
    setDraft("");
    setSeen((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const send = (text: string) => {
    const body = text.trim();
    if (!message || !body || replied[message.id]) return;
    const id = message.id;
    setReplied((prev) => ({ ...prev, [id]: body }));
    setDraft("");
    onReply?.(message, body);
    timers.current.push(
      window.setTimeout(() => setAcked((prev) => [...prev, id]), 700),
    );
  };

  const answered = message ? replied[message.id] : undefined;

  return (
    <section
      aria-label={title}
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
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-4">
          <header className="min-w-0">
            <h3 className="m-0 text-[20px] leading-[26px] font-[590] tracking-[-0.012em]">
              {title}
            </h3>
            <p
              className="m-0 mt-1 text-[13px] leading-[20px] tracking-[-0.011em]"
              style={{ color: c.sub }}
            >
              {messages.length} today
            </p>
          </header>
          <div className="shrink-0 text-right">
            <p
              aria-live="polite"
              className="m-0 text-[32px] leading-[32px] font-[510] tracking-[-0.022em] tabular-nums"
            >
              {waiting}
            </p>
            <p
              className="m-0 mt-1.5 text-[13px] leading-[20px]"
              style={{ color: c.sub }}
            >
              Waiting on you
            </p>
          </div>
        </div>
        <div role="group" aria-label="Filter" className="mt-3 flex gap-1.5">
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-filter={f.id}
                aria-pressed={on}
                tabIndex={opened ? -1 : 0}
                onClick={() => setFilter(f.id)}
                className={`flex h-7 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-[13px] leading-[20px] font-[510] tracking-[-0.011em] motion-safe:transition-colors motion-safe:duration-150 ${RING}`}
                style={{
                  background: on ? c.chip : "transparent",
                  color: on ? c.text : c.sub,
                }}
              >
                {f.label}
                <span className="tabular-nums" style={{ color: c.sub }}>
                  {count(f.id)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* The list and the conversation share one cell, so opening a message never resizes the tray. */}
      <div
        className="grid overflow-hidden rounded-b-xl border-t"
        style={{ borderColor: c.border, height: messages.length * ROW }}
      >
        <ul
          aria-hidden={opened}
          inert={opened}
          className="relative m-0 list-none overflow-hidden p-0 [grid-area:1/1] motion-safe:transition-[transform,opacity] motion-safe:duration-300"
          style={{
            transform: opened ? "translateX(-16%)" : "none",
            opacity: opened ? 0 : 1,
          }}
        >
          {messages.map((m) => {
            const at = shown.indexOf(m);
            const on = at >= 0;
            const done = replied[m.id];
            const unread = !seen.includes(m.id) && !done;
            return (
              <li
                key={m.id}
                aria-hidden={!on}
                inert={!on}
                className="motion-safe:transition-[transform,opacity] motion-safe:duration-300"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: ROW,
                  opacity: on ? 1 : 0,
                  visibility: on ? "visible" : "hidden",
                  transform: `translateY(${(on ? at : messages.indexOf(m)) * ROW}px)`,
                }}
              >
                <button
                  type="button"
                  data-message={m.id}
                  onClick={() => open(m.id)}
                  className={`flex size-full cursor-pointer items-center gap-3 border-0 border-b bg-transparent px-5 text-left ${RING}`}
                  style={{ borderColor: c.border, borderBottomStyle: "solid" }}
                >
                  <span
                    aria-hidden="true"
                    className="flex shrink-0 items-center justify-center rounded-lg text-[13px] leading-[20px] font-[590]"
                    style={{
                      width: 32,
                      height: 32,
                      background: c.tile,
                      color: c.soft,
                    }}
                  >
                    {m.bot.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span
                        className="truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]"
                        style={{ color: c.text }}
                      >
                        {m.bot}
                      </span>
                      <span
                        className="shrink-0 text-[12px] leading-[16px] tracking-[-0.005em] tabular-nums"
                        style={{ color: c.faint }}
                      >
                        {m.time}
                      </span>
                    </span>
                    <span className="flex items-center justify-between gap-3">
                      <span
                        className="truncate text-[12.5px] leading-[18px] tracking-[-0.008em]"
                        style={{ color: done ? c.faint : c.sub }}
                      >
                        {done ? `You: ${done}` : m.text}
                      </span>
                      {unread && (
                        <Dot
                          size={8}
                          color={m.kind === "question" ? ORANGE : ACCENT}
                        />
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div
          aria-hidden={!opened}
          inert={!opened}
          className="flex min-h-0 min-w-0 flex-col [grid-area:1/1] motion-safe:transition-[transform,opacity] motion-safe:duration-300"
          style={{
            transform: opened ? "none" : "translateX(100%)",
            opacity: opened ? 1 : 0,
          }}
        >
          <div className="flex items-center gap-2 px-3 py-2">
            <button
              type="button"
              data-back=""
              aria-label="Back to messages"
              onClick={() => setOpened(false)}
              className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 ${RING}`}
              style={{ background: c.chip, color: c.soft }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                width="16"
                height="16"
                fill="none"
                className="block"
              >
                <path
                  d="M10 3.5 5.5 8l4.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <p className="m-0 truncate text-[13.5px] leading-[20px] font-[510] tracking-[-0.011em]">
              {message?.bot}
              <span className="font-normal" style={{ color: c.faint }}>
                {" "}
                {message?.role}
              </span>
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-5 pb-2">
            <p
              className="m-0 max-w-[86%] self-start rounded-xl px-3 py-2 text-[13.5px] leading-[20px] tracking-[-0.011em]"
              style={{ background: c.bubble, color: c.soft }}
            >
              {message?.text}
            </p>
            {answered && (
              <p
                className="m-0 max-w-[86%] self-end rounded-xl px-3 py-2 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                style={{ background: ACCENT, color: "var(--surface-1)" }}
              >
                {answered}
              </p>
            )}
            {answered && message?.ack && acked.includes(message.id) && (
              <p
                className="m-0 max-w-[86%] self-start rounded-xl px-3 py-2 text-[13.5px] leading-[20px] tracking-[-0.011em]"
                style={{ background: c.bubble, color: c.soft }}
              >
                {message.ack}
              </p>
            )}
          </div>

          {message?.kind === "question" && !answered ? (
            <div className="px-5 pb-4">
              <div className="flex flex-wrap gap-1.5">
                {message.replies?.map((reply, i) => (
                  <button
                    key={reply}
                    type="button"
                    data-reply={i}
                    onClick={() => send(reply)}
                    className={`h-7 cursor-pointer rounded-full border-0 px-3 text-[12.5px] leading-[18px] font-[510] tracking-[-0.008em] ${RING}`}
                    style={{ background: c.chip, color: c.text }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
              <form
                className="mt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(draft);
                }}
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  aria-label={`Reply to ${message.bot}`}
                  placeholder="Or write your own reply"
                  className="h-9 w-full rounded-full border px-3.5 text-[16px] tracking-[-0.011em] outline-none focus:border-brand-2 sm:text-[13px]"
                  style={{
                    background: c.bubble,
                    borderColor: c.border,
                    color: c.text,
                  }}
                />
              </form>
            </div>
          ) : (
            <p
              className="m-0 px-5 pb-4 text-[12.5px] leading-[18px] tracking-[-0.008em]"
              style={{ color: c.faint }}
            >
              {answered ? "Replied" : "No reply needed"}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
