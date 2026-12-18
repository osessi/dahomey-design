"use client";

/**
 * Retro Board, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { Layers, Plus, ChevronUp, ArrowRight } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function Frame({
  name,
  title,
  description,
  theme,
  className,
  toolbar,
  children,
}: {
  name: string;
  title: string;
  description: string;
  theme: "dark" | "light";
  className?: string;
  toolbar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const dark = theme === "dark";
  return (
    <section
      aria-label={name}
      className={twMerge(
        clsx(
          "w-full overflow-hidden rounded-xl border font-sans antialiased",
          className,
        ),
      )}
      style={
        {
          background: dark ? "var(--surface-1)" : "var(--background)",
          color: dark ? "var(--foreground)" : "var(--foreground)",
          borderColor: dark ? "color-mix(in srgb, var(--foreground) 7.1%, transparent)" : "color-mix(in srgb, var(--foreground) 8.6%, transparent)",
          "--board-panel": dark ? "var(--surface-2)" : "var(--surface-1)",
          "--board-canvas": dark ? "var(--surface-1)" : "var(--background)",
          "--board-input": dark ? "var(--surface-3)" : "var(--surface-2)",
          "--board-accent": dark ? "var(--brand-2)" : "var(--brand-2)",
        } as React.CSSProperties
      }
    >
      <header className="flex items-center justify-between border-b border-current/[0.07] px-6 py-3 text-[11px]">
        <span className="flex items-center gap-2">
          <Layers size={14} className="opacity-45" />
          <span className="opacity-50">Workspace</span>
          <span className="px-1 opacity-20">/</span>
          {name}
        </span>
        <span className="flex size-6 items-center justify-center rounded-full border border-current/10 text-[9px] opacity-60">
          AL
        </span>
      </header>
      <div className="px-6 pb-5 pt-6">
        <p className="mb-2 text-[9px] tracking-[0.14em] opacity-35">
          PRODUCT WORKSPACE
        </p>
        <h2 className="text-[23px] font-medium tracking-[-0.035em]">{title}</h2>
        <p className="mt-2 text-xs leading-relaxed opacity-45">{description}</p>
      </div>
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-current/[0.07] px-6 py-3">
          {toolbar}
        </div>
      )}
      {children}
    </section>
  );
}
const button =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-current/10 px-2.5 py-1.5 text-[11px] transition-colors hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-25";
const primary =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-background/15 bg-brand-2 px-3 py-1.5 text-[11px] font-medium text-background hover:bg-brand-2 focus-visible:outline-2 focus-visible:outline-offset-2";
const input =
  "min-w-0 rounded-md border border-current/10 bg-[var(--board-input)] px-3 py-2 text-xs outline-none focus:border-brand-2";

export interface RetroNote {
  id: string;
  column: "keep" | "improve" | "try";
  text: string;
  author: string;
  votes: number;
  action?: boolean;
  done?: boolean;
}
export interface RetroBoardProps {
  title?: string;
  theme?: "dark" | "light";
  initialNotes?: RetroNote[];
  onNotesChange?: (notes: RetroNote[]) => void;
  voteLimit?: number;
  className?: string;
}
const columns = [
  {
    id: "keep",
    title: "Keep doing",
    hint: "What gave us momentum?",
    color: "var(--brand-3)",
  },
  {
    id: "improve",
    title: "Do differently",
    hint: "Where did we get stuck?",
    color: "var(--primary)",
  },
  {
    id: "try",
    title: "Try next",
    hint: "One small experiment.",
    color: "var(--brand-2)",
  },
] as const;
const initial: RetroNote[] = [
  {
    id: "a",
    column: "keep",
    text: "The smaller pull requests made reviews feel effortless.",
    author: "JD",
    votes: 5,
  },
  {
    id: "b",
    column: "keep",
    text: "A short async update beats another status meeting.",
    author: "AL",
    votes: 3,
  },
  {
    id: "c",
    column: "improve",
    text: "Decisions got lost between the project doc and chat.",
    author: "SK",
    votes: 4,
    action: true,
  },
  {
    id: "d",
    column: "improve",
    text: "We left accessibility checks until the last day.",
    author: "MK",
    votes: 2,
  },
  {
    id: "e",
    column: "try",
    text: "One owner for every decision. One place to find it.",
    author: "AL",
    votes: 6,
    action: true,
  },
  {
    id: "f",
    column: "try",
    text: "Reserve Friday mornings for finishing, not starting.",
    author: "JD",
    votes: 2,
  },
];
export function RetroBoard({
  title = "A little better, every cycle.",
  theme: themeProp,
  initialNotes = initial,
  onNotesChange,
  voteLimit = 3,
  className,
}: RetroBoardProps) {
  const theme = useMode(themeProp);
  const [notes, setNotes] = React.useState(() =>
    initialNotes.map((note) => ({ ...note })),
  );
  const [phase, setPhase] = React.useState("Reflect");
  const [voted, setVoted] = React.useState<string[]>([]);
  const [revealed, setRevealed] = React.useState(true);
  const [adding, setAdding] = React.useState<RetroNote["column"] | null>(null);
  const [draft, setDraft] = React.useState("");
  const current = React.useRef(notes);
  const update = (next: RetroNote[]) => {
    current.current = next;
    setNotes(next);
    onNotesChange?.(next);
  };
  const patch = (id: string, values: Partial<RetroNote>) =>
    update(
      current.current.map((note) =>
        note.id === id ? { ...note, ...values } : note,
      ),
    );
  const vote = (note: RetroNote) => {
    const has = voted.includes(note.id);
    if (!has && voted.length >= Math.max(0, voteLimit)) return;
    patch(note.id, { votes: Math.max(0, note.votes + (has ? -1 : 1)) });
    setVoted((values) =>
      has ? values.filter((id) => id !== note.id) : [...values, note.id],
    );
  };
  const actions = notes.filter((note) => note.action);
  return (
    <Frame
      name="Retrospective"
      title={title}
      description="Keep what works. Be honest about what doesn't. Leave with a next step."
      theme={theme}
      className={className}
      toolbar={
        <>
          <div
            className="flex gap-1"
            role="group"
            aria-label="Retrospective phase"
          >
            {["Reflect", "Vote", "Actions"].map((value, i) => (
              <button
                key={value}
                className={button}
                aria-pressed={phase === value}
                onClick={() => setPhase(value)}
                style={{
                  background:
                    phase === value ? "var(--board-input)" : undefined,
                }}
              >
                <span className="mr-1 text-[9px] opacity-35">0{i + 1}</span>
                {value}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] opacity-40">
              {voted.length} / {Math.max(0, voteLimit)} votes used
            </span>
            <button
              className={button}
              aria-pressed={!revealed}
              onClick={() => setRevealed(!revealed)}
            >
              {revealed ? "Hide notes" : "Reveal notes"}
            </button>
          </div>
        </>
      }
    >
      {phase === "Actions" ? (
        <div className="space-y-3 bg-[var(--board-canvas)] p-5">
          <p className="mb-4 text-[10px] tracking-wider opacity-40">
            TURN THE CONVERSATION INTO PROGRESS
          </p>
          {actions.map((note) => (
            <article
              key={note.id}
              className="flex items-start gap-3 rounded-lg border border-current/10 bg-[var(--board-panel)] p-4"
            >
              <input
                type="checkbox"
                aria-label={`Complete action ${note.text}`}
                checked={Boolean(note.done)}
                onChange={(event) =>
                  patch(note.id, { done: event.target.checked })
                }
                className="mt-1 accent-brand-2"
              />
              <div className="flex-1">
                <p
                  className={`text-xs leading-relaxed ${note.done ? "line-through opacity-35" : ""}`}
                >
                  {revealed ? note.text : "Note hidden"}
                </p>
                <p className="mt-2 text-[10px] opacity-35">
                  {note.author} · {note.done ? "Completed" : "Next cycle"}
                </p>
              </div>
              <button
                className={button}
                onClick={() => patch(note.id, { action: false, done: false })}
              >
                Remove action
              </button>
            </article>
          ))}
          {!actions.length && (
            <p className="p-10 text-center text-xs opacity-40">
              Mark a note as an action to bring it into the next cycle.
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 bg-[var(--board-canvas)] p-5 md:grid-cols-3">
          {columns.map((column) => (
            <div key={column.id}>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-2 text-xs font-medium">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ background: column.color }}
                    />
                    {column.title}
                    <span className="ml-1 text-[10px] opacity-30">
                      {notes.filter((note) => note.column === column.id).length}
                    </span>
                  </h3>
                  <p className="mt-1.5 text-[10px] opacity-35">{column.hint}</p>
                </div>
                <button
                  aria-label={`Add to ${column.title}`}
                  className="rounded border border-current/10 p-1"
                  onClick={() => {
                    setAdding(column.id);
                    setDraft("");
                  }}
                >
                  <Plus size={12} />
                </button>
              </div>
              {adding === column.id && (
                <form
                  className="mb-3 space-y-2 rounded-lg border border-brand-2/31 bg-[var(--board-panel)] p-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!draft.trim()) return;
                    update([
                      ...current.current,
                      {
                        id: crypto.randomUUID(),
                        column: column.id,
                        text: draft.trim(),
                        author: "You",
                        votes: 0,
                      },
                    ]);
                    setAdding(null);
                    setDraft("");
                  }}
                >
                  <textarea
                    aria-label="Retrospective note"
                    className={input + "w-full resize-none"}
                    placeholder="One thought to share…"
                    required
                    maxLength={400}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <div className="flex gap-2">
                    <button className={primary} type="submit">
                      Add note
                    </button>
                    <button
                      type="button"
                      className={button}
                      onClick={() => setAdding(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              <div className="space-y-3">
                {notes
                  .filter((note) => note.column === column.id)
                  .sort((a, b) => (phase === "Vote" ? b.votes - a.votes : 0))
                  .map((note) => (
                    <article
                      key={note.id}
                      className="rounded-lg border border-current/10 bg-[var(--board-panel)] p-4"
                    >
                      <p className="min-h-[65px] text-xs leading-relaxed">
                        {revealed
                          ? note.text
                          : "This thought is hidden until notes are revealed."}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="flex size-5 items-center justify-center rounded-full border border-current/10 text-[8px] opacity-50">
                          {note.author}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            aria-label={`${voted.includes(note.id) ? "Remove vote from" : "Vote for"} ${note.text}`}
                            aria-pressed={voted.includes(note.id)}
                            disabled={
                              !revealed ||
                              (!voted.includes(note.id) &&
                                voted.length >= Math.max(0, voteLimit))
                            }
                            onClick={() => vote(note)}
                            className={button}
                            style={{
                              color: voted.includes(note.id)
                                ? "var(--board-accent)"
                                : undefined,
                            }}
                          >
                            <ChevronUp size={12} />
                            {note.votes}
                          </button>
                          <button
                            aria-label={`Make action: ${note.text}`}
                            aria-pressed={Boolean(note.action)}
                            disabled={!revealed}
                            onClick={() =>
                              patch(note.id, {
                                action: !note.action,
                                done: false,
                              })
                            }
                            className="rounded border border-current/10 p-1.5 disabled:opacity-25"
                            style={{
                              color: note.action ? column.color : undefined,
                            }}
                          >
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <footer
        role="status"
        className="flex justify-between border-t border-current/[0.07] px-5 py-3 text-[10px] opacity-40"
      >
        <span>
          {notes.length} thoughts · {actions.length} actions ·{" "}
          {actions.filter((note) => note.done).length} complete
        </span>
        <span>
          {phase === "Vote"
            ? "Most-voted thoughts appear first"
            : "Make the next cycle count."}
        </span>
      </footer>
    </Frame>
  );
}
export default RetroBoard;
