"use client";

/**
 * Sticky Notes Wall, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import {
  Plus,
  Pin,
  X,
  GripHorizontal,
  StickyNote,
  ArrowUpRight,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface WallNote {
  id: string;
  text: string;
  x: number;
  y: number;
  color: "yellow" | "purple" | "green" | "blue";
  category: string;
  author: string;
  pinned?: boolean;
}
export interface StickyNotesWallProps {
  title?: string;
  description?: string;
  theme?: "dark" | "light";
  initialNotes?: WallNote[];
  onNotesChange?: (notes: WallNote[]) => void;
  className?: string;
}
const colors = {
  yellow: "var(--primary)",
  purple: "var(--brand-2)",
  green: "var(--brand-3)",
  blue: "var(--primary)",
};
const seed: WallNote[] = [
  {
    id: "1",
    text: "Make the first five minutes feel effortless. Less setup. More creating.",
    x: 40,
    y: 38,
    color: "yellow",
    category: "Ideas",
    author: "AL",
    pinned: true,
  },
  {
    id: "2",
    text: "People aren't looking for more features. They're looking for a clearer next step.",
    x: 290,
    y: 64,
    color: "purple",
    category: "Research",
    author: "SK",
  },
  {
    id: "3",
    text: "What if the empty state was the best part of the product?",
    x: 545,
    y: 30,
    color: "green",
    category: "Ideas",
    author: "JD",
  },
  {
    id: "4",
    text: "Prototype quick-add. Test with three people before Friday.",
    x: 85,
    y: 259,
    color: "blue",
    category: "To do",
    author: "JD",
  },
  {
    id: "5",
    text: "A little room to think. Whitespace is a feature, too.",
    x: 378,
    y: 276,
    color: "yellow",
    category: "Ideas",
    author: "AL",
  },
  {
    id: "6",
    text: "Ship something small.\nListen carefully.\nRepeat.",
    x: 650,
    y: 251,
    color: "purple",
    category: "To do",
    author: "SK",
  },
];

export function StickyNotesWall({
  title = "Product discovery",
  description = "A shared space for early thoughts, research, and what comes next.",
  theme: themeProp,
  initialNotes = seed,
  onNotesChange,
  className,
}: StickyNotesWallProps) {
  const theme = useMode(themeProp);
  const [notes, setNotes] = React.useState<WallNote[]>(() =>
    initialNotes.map((note) => ({ ...note })),
  );
  const [filter, setFilter] = React.useState("All notes");
  const [editing, setEditing] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [color, setColor] = React.useState<WallNote["color"]>("yellow");
  const board = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    id: string;
    x: number;
    y: number;
    startX: number;
    startY: number;
  } | null>(null);
  const current = React.useRef(notes);
  const update = (next: WallNote[]) => {
    current.current = next;
    setNotes(next);
    onNotesChange?.(next);
  };
  const change = (id: string, patch: Partial<WallNote>) =>
    update(
      current.current.map((note) =>
        note.id === id ? { ...note, ...patch } : note,
      ),
    );
  const remove = (id: string) => {
    update(current.current.filter((note) => note.id !== id));
    setSelected(null);
    setEditing(null);
  };
  const dark = theme === "dark";
  const categories = [
    "All notes",
    ...new Set(notes.map((note) => note.category)),
  ];
  const visible = notes.filter(
    (note) => filter === "All notes" || note.category === filter,
  );
  const add = () => {
    const id = crypto.randomUUID();
    const next: WallNote = {
      id,
      text: "",
      x: 110 + (notes.length % 4) * 100,
      y: 90 + (notes.length % 3) * 60,
      color,
      category: filter === "All notes" ? "Ideas" : filter,
      author: "You",
    };
    update([...current.current, next]);
    setEditing(id);
    setSelected(id);
  };
  return (
    <section
      aria-label="Sticky notes wall"
      className={twMerge(
        clsx(
          "w-full overflow-hidden rounded-xl border font-sans antialiased",
          className,
        ),
      )}
      style={{
        background: dark ? "var(--surface-1)" : "var(--background)",
        color: dark ? "var(--foreground)" : "var(--foreground)",
        borderColor: dark ? "color-mix(in srgb, var(--foreground) 7.1%, transparent)" : "color-mix(in srgb, var(--foreground) 8.6%, transparent)",
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-current/[0.07] px-6 py-3">
        <div className="flex items-center gap-2 text-xs font-medium">
          <StickyNote size={15} className="opacity-50" /> Workspace{" "}
          <span className="px-1 opacity-25">/</span> Discovery{" "}
          <span className="ml-2 rounded border border-current/15 px-1.5 py-0.5 text-[9px] opacity-50">
            Private
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[11px] opacity-40 sm:block">
            Personal workspace
          </span>
          <span className="flex size-7 items-center justify-center rounded-full border border-current/20 text-[10px]">
            AL
          </span>
        </div>
      </header>
      <div className="px-7 pt-7">
        <p className="mb-2 text-[10px] tracking-[0.16em] opacity-40">
          PROJECT / NOTES
        </p>
        <h2 className="text-[23px] font-medium tracking-[-0.035em]">{title}</h2>
        <p className="mt-2 text-[12px] leading-relaxed opacity-45">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-7 pb-4 pt-6">
        <div
          role="group"
          aria-label="Filter notes"
          className="flex flex-wrap gap-1"
        >
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              aria-pressed={filter === category}
              className="rounded-md border px-2.5 py-1.5 text-[11px] transition-colors hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                borderColor:
                  filter === category
                    ? dark
                      ? "color-mix(in srgb, var(--foreground) 8.2%, transparent)"
                      : "color-mix(in srgb, var(--foreground) 9.4%, transparent)"
                    : "transparent",
                background:
                  filter === category
                    ? dark
                      ? "var(--surface-3)"
                      : "var(--surface-2)"
                    : undefined,
              }}
            >
              {category}
              <span className="ml-2 opacity-35">
                {category === "All notes"
                  ? notes.length
                  : notes.filter((note) => note.category === category).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="New note color"
            className="flex gap-1.5"
          >
            {Object.entries(colors).map(([key, value]) => (
              <button
                key={key}
                aria-label={`${key} note`}
                aria-pressed={color === key}
                onClick={() => setColor(key as WallNote["color"])}
                className="size-4 rounded-full border-2 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  background: value,
                  borderColor:
                    color === key ? (dark ? "var(--foreground)" : "var(--foreground)") : "transparent",
                }}
              />
            ))}
          </div>
          <button
            onClick={add}
            className="flex items-center gap-1.5 rounded-md border border-background/15 bg-brand-2 px-3 py-1.5 text-[11px] font-medium text-background  hover:bg-brand-2 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Plus size={13} /> Add note
          </button>
        </div>
      </div>
      <div className="overflow-x-auto border-t border-current/[0.07]">
        <div
          ref={board}
          className="relative h-[490px] min-w-[860px]"
          style={{
            backgroundColor: dark ? "var(--surface-1)" : "var(--background)",
            backgroundImage: `radial-gradient(${dark ? "color-mix(in srgb, var(--foreground) 4.7%, transparent)" : "color-mix(in srgb, var(--foreground) 8.2%, transparent)"} 0.65px, transparent 0.65px)`,
            backgroundSize: "24px 24px",
          }}
        >
          {visible.map((note) => (
            <article
              key={note.id}
              aria-label={`Note by ${note.author}`}
              onFocus={() => setSelected(note.id)}
              className="absolute flex h-[183px] w-[184px] flex-col rounded-lg border  outline-offset-2"
              style={{
                left: note.x,
                top: note.y,
                background: dark
                  ? `color-mix(in srgb, ${colors[note.color]} 8%, var(--surface-2))`
                  : `color-mix(in srgb, ${colors[note.color]} 8%, var(--surface-1))`,
                color: dark ? "var(--foreground)" : "var(--foreground)",
                borderColor:
                  selected === note.id
                    ? `color-mix(in srgb, ${colors[note.color]} 56.5%, transparent)`
                    : dark
                      ? "color-mix(in srgb, var(--foreground) 6.3%, transparent)"
                      : "color-mix(in srgb, var(--foreground) 7.8%, transparent)",
                zIndex: selected === note.id ? 20 : note.pinned ? 10 : 1,
                outline:
                  selected === note.id
                    ? `1px solid color-mix(in srgb, ${colors[note.color]} 31.4%, transparent)`
                    : undefined,
              }}
            >
              <div className="flex items-center justify-between px-3 pt-2.5">
                <button
                  aria-label={`Move note by ${note.author}`}
                  className="touch-none cursor-grab rounded p-1 active:cursor-grabbing focus-visible:outline-2"
                  onKeyDown={(event) => {
                    const directions: Record<string, number[]> = {
                      ArrowLeft: [-10, 0],
                      ArrowRight: [10, 0],
                      ArrowUp: [0, -10],
                      ArrowDown: [0, 10],
                    };
                    const delta = directions[event.key];
                    if (delta) {
                      event.preventDefault();
                      change(note.id, {
                        x: Math.max(8, Math.min(668, note.x + delta[0])),
                        y: Math.max(8, Math.min(299, note.y + delta[1])),
                      });
                    }
                  }}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setSelected(note.id);
                    const rect = board.current!.getBoundingClientRect();
                    drag.current = {
                      id: note.id,
                      x: note.x,
                      y: note.y,
                      startX:
                        event.clientX /
                        (rect.width / board.current!.offsetWidth),
                      startY:
                        event.clientY /
                        (rect.height / board.current!.offsetHeight),
                    };
                  }}
                  onPointerMove={(event) => {
                    const d = drag.current;
                    if (!d || d.id !== note.id) return;
                    const rect = board.current!.getBoundingClientRect();
                    change(note.id, {
                      x: Math.max(
                        8,
                        Math.min(
                          board.current!.offsetWidth - 192,
                          d.x +
                            event.clientX /
                              (rect.width / board.current!.offsetWidth) -
                            d.startX,
                        ),
                      ),
                      y: Math.max(
                        8,
                        Math.min(
                          299,
                          d.y +
                            event.clientY /
                              (rect.height / board.current!.offsetHeight) -
                            d.startY,
                        ),
                      ),
                    });
                  }}
                  onPointerUp={() => {
                    drag.current = null;
                  }}
                  onPointerCancel={() => {
                    drag.current = null;
                  }}
                >
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-1.5 rounded-sm"
                      style={{ background: colors[note.color] }}
                    />
                    <span className="text-[9px] tracking-wide opacity-40">
                      N-{String(notes.indexOf(note) + 1).padStart(3, "0")}
                    </span>
                    <GripHorizontal size={11} className="opacity-25" />
                  </span>
                </button>
                <div className="flex">
                  <button
                    aria-label={note.pinned ? "Unpin note" : "Pin note"}
                    aria-pressed={Boolean(note.pinned)}
                    onClick={() => change(note.id, { pinned: !note.pinned })}
                    className="rounded p-1 hover:bg-foreground/5"
                  >
                    <Pin
                      size={11}
                      fill={note.pinned ? "currentColor" : "none"}
                    />
                  </button>
                  <button
                    aria-label={`Delete note by ${note.author}`}
                    onClick={() => remove(note.id)}
                    className="rounded p-1 hover:bg-foreground/5"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
              {editing === note.id ? (
                <textarea
                  autoFocus
                  aria-label="Note text"
                  value={note.text}
                  onChange={(event) =>
                    change(note.id, { text: event.target.value })
                  }
                  onBlur={() => setEditing(null)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Escape" ||
                      (event.key === "Enter" &&
                        (event.metaKey || event.ctrlKey))
                    )
                      setEditing(null);
                  }}
                  maxLength={400}
                  placeholder="An idea worth keeping…"
                  className="mx-4 mt-2 min-h-0 flex-1 resize-none bg-transparent text-[13px] leading-relaxed outline-none"
                />
              ) : (
                <button
                  onClick={() => {
                    setSelected(note.id);
                    setEditing(note.id);
                  }}
                  aria-label={`Edit note: ${note.text || "Empty note"}`}
                  className="mx-4 mt-2 min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap text-left text-[13px] leading-relaxed focus-visible:outline-2"
                >
                  {note.text || "An idea worth keeping…"}
                </button>
              )}
              <footer className="mx-4 mb-3 mt-2 flex items-center justify-between border-t border-current/[0.07] pt-2 text-[9px]">
                <span className="opacity-50">{note.category}</span>
                <span
                  className="flex size-5 items-center justify-center rounded-full border border-current/10 text-[8px] font-medium"
                  style={{ color: colors[note.color] }}
                >
                  {note.author}
                </span>
              </footer>
            </article>
          ))}
          {!visible.length && (
            <p className="p-10 text-sm opacity-40">
              A clean slate. Add your first note.
            </p>
          )}
        </div>
      </div>
      <footer className="flex justify-between border-t border-current/10 px-6 py-3 text-[10px] opacity-40">
        <span role="status">{visible.length} notes · Click a note to edit</span>
        <span className="flex items-center gap-1">
          Drag to rearrange <ArrowUpRight size={11} />
        </span>
      </footer>
    </section>
  );
}
export default StickyNotesWall;
