"use client";

/**
 * Mood Board Canvas, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { Layers, Plus, X, ArrowUp, ArrowDown } from "lucide-react";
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

export interface MoodTile {
  id: string;
  type: "image" | "palette" | "text";
  title: string;
  content: string;
  colors?: string[];
}
export interface MoodBoardCanvasProps {
  title?: string;
  theme?: "dark" | "light";
  initialTiles?: MoodTile[];
  onTilesChange?: (tiles: MoodTile[]) => void;
  className?: string;
}
const initial: MoodTile[] = [
  {
    id: "m1",
    type: "image",
    title: "Quiet architecture",
    content:
      "/demo-media/photos/kente-metier.webp",
  },
  {
    id: "m2",
    type: "palette",
    title: "Soft structure",
    content: "A little warmth. A clear point of view.",
    colors: ["var(--surface-3)", "var(--muted-foreground)", "var(--primary)", "var(--foreground)", "var(--brand-2)"],
  },
  {
    id: "m3",
    type: "text",
    title: "Type direction",
    content: "Less, but\nbetter.",
  },
  {
    id: "m4",
    type: "image",
    title: "Natural rhythm",
    content:
      "/demo-media/photos/ganvie-mangrove.webp",
  },
  {
    id: "m5",
    type: "text",
    title: "The feeling",
    content: "Calm. Considered.\nA little unexpected.",
  },
  {
    id: "m6",
    type: "image",
    title: "Room to breathe",
    content:
      "/demo-media/photos/kente-palmier.webp",
  },
];
export function MoodBoardCanvas({
  title = "A direction worth exploring.",
  theme: themeProp,
  initialTiles = initial,
  onTilesChange,
  className,
}: MoodBoardCanvasProps) {
  const theme = useMode(themeProp);
  const [tiles, setTiles] = React.useState(() =>
    initialTiles.map((tile) => ({ ...tile })),
  );
  const [filter, setFilter] = React.useState("all");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [kind, setKind] = React.useState<MoodTile["type"]>("image");
  const [name, setName] = React.useState("");
  const [content, setContent] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const dragged = React.useRef<string | null>(null);
  const current = React.useRef(tiles);
  const update = (next: MoodTile[]) => {
    current.current = next;
    setTiles(next);
    onTilesChange?.(next);
  };
  const move = (id: string, delta: number) => {
    const next = [...current.current];
    const index = next.findIndex((tile) => tile.id === id);
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  };
  const visible = tiles.filter(
    (tile) => filter === "all" || tile.type === filter,
  );
  const active = tiles.find((tile) => tile.id === selected);
  const patch = (id: string, values: Partial<MoodTile>) =>
    update(
      current.current.map((tile) =>
        tile.id === id ? { ...tile, ...values } : tile,
      ),
    );
  const add = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !content.trim()) return;
    const id = crypto.randomUUID();
    update([
      ...current.current,
      {
        id,
        type: kind,
        title: name.trim(),
        content: kind === "palette" ? "Custom palette" : content.trim(),
        ...(kind === "palette"
          ? {
              colors: content
                .split(",")
                .map((value) => value.trim())
                .filter((value) => /^#[0-9a-f]{6}$/i.test(value)),
            }
          : {}),
      },
    ]);
    setSelected(id);
    setFilter("all");
    setAdding(false);
    setName("");
    setContent("");
  };
  return (
    <Frame
      name="Mood board"
      title={title}
      description="Gather references. Find the thread that ties everything together."
      theme={theme}
      className={className}
      toolbar={
        <>
          <div
            role="group"
            aria-label="Filter references"
            className="flex gap-1"
          >
            {["all", "image", "palette", "text"].map((type) => (
              <button
                key={type}
                className={button}
                aria-pressed={filter === type}
                onClick={() => setFilter(type)}
                style={{
                  background:
                    filter === type ? "var(--board-input)" : undefined,
                }}
              >
                {
                  (
                    {
                      all: "All references",
                      image: "Images",
                      palette: "Colors",
                      text: "Typography",
                    } as Record<string, string>
                  )[type]
                }
              </button>
            ))}
          </div>
          <button
            className={primary}
            onClick={() => setAdding(!adding)}
            aria-expanded={adding}
          >
            <Plus size={13} /> Add reference
          </button>
        </>
      }
    >
      {adding && (
        <form
          onSubmit={add}
          className="grid gap-3 border-b border-current/10 p-5 sm:grid-cols-2"
        >
          <input
            aria-label="Reference title"
            className={input}
            placeholder="Reference title"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={80}
          />
          <select
            aria-label="Reference type"
            className={input}
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as MoodTile["type"])
            }
          >
            <option value="image">Image URL</option>
            <option value="text">Text</option>
            <option value="palette">Color palette</option>
          </select>
          <input
            aria-label="Reference content"
            type={kind === "image" ? "url" : "text"}
            pattern={
              kind === "palette"
                ? "#[0-9A-Fa-f]{6}(, *#[0-9A-Fa-f]{6})*"
                : undefined
            }
            className={input}
            placeholder={
              kind === "palette"
                ? "var(--brand-2), var(--brand-3), var(--foreground)"
                : kind === "image"
                  ? "https://…"
                  : "Words to set the direction"
            }
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />
          <div className="flex gap-2">
            <button className={primary} type="submit">
              Add to board
            </button>
            <button
              className={button}
              type="button"
              onClick={() => setAdding(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="grid gap-4 bg-[var(--board-canvas)] p-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((tile) => (
          <article
            key={tile.id}
            draggable
            onDragStart={() => {
              dragged.current = tile.id;
            }}
            onDragEnd={() => {
              dragged.current = null;
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const from = current.current.findIndex(
                (item) => item.id === dragged.current,
              );
              const to = current.current.findIndex(
                (item) => item.id === tile.id,
              );
              if (from < 0 || from === to) return;
              const next = [...current.current];
              const [item] = next.splice(from, 1);
              next.splice(to, 0, item);
              update(next);
              dragged.current = null;
            }}
            className="overflow-hidden rounded-lg border bg-[var(--board-panel)]"
            style={{
              borderColor: selected === tile.id ? "color-mix(in srgb, var(--brand-2) 56.5%, transparent)" : "#88888820",
            }}
          >
            <button
              aria-label={`Select reference ${tile.title}`}
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-3px]"
              onClick={() => setSelected(selected === tile.id ? null : tile.id)}
            >
              {tile.type === "image" ? (
                <div
                  role="img"
                  aria-label={tile.title}
                  className="h-[190px] bg-cover bg-center"
                  style={{
                    backgroundColor: "var(--foreground)",
                    backgroundImage: `url(${JSON.stringify(tile.content)})`,
                  }}
                />
              ) : tile.type === "palette" ? (
                <div className="flex h-[190px]">
                  {(tile.colors ?? []).map((color, i) => (
                    <div
                      key={i}
                      className="flex flex-1 items-end justify-center pb-4"
                      style={{ background: color }}
                    >
                      <span className="rounded bg-foreground/30 px-1 py-0.5 text-[8px] text-background">
                        {color}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="flex h-[190px] items-center px-6"
                  style={{
                    background:
                      tile.id === "m3"
                        ? "var(--border)"
                        : theme === "dark"
                          ? "var(--surface-3)"
                          : "var(--surface-2)",
                    color: tile.id === "m3" ? "var(--foreground)" : undefined,
                  }}
                >
                  <p className="whitespace-pre-wrap font-serif text-[30px] leading-tight tracking-tight">
                    {tile.content}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-between px-3 py-3">
                <span className="text-[11px] font-medium">{tile.title}</span>
                <span className="text-[9px] capitalize opacity-35">
                  {tile.type}
                </span>
              </div>
            </button>
            <div className="flex items-center justify-between border-t border-current/[0.06] px-2 py-1.5">
              <span className="px-1 text-[9px] opacity-30">
                REFERENCE {String(tiles.indexOf(tile) + 1).padStart(2, "0")}
              </span>
              <div className="flex gap-1">
                <button
                  aria-label={`Move ${tile.title} earlier`}
                  disabled={tiles.indexOf(tile) === 0}
                  onClick={() => move(tile.id, -1)}
                  className="rounded p-1 disabled:opacity-20"
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  aria-label={`Move ${tile.title} later`}
                  disabled={tiles.indexOf(tile) === tiles.length - 1}
                  onClick={() => move(tile.id, 1)}
                  className="rounded p-1 disabled:opacity-20"
                >
                  <ArrowDown size={12} />
                </button>
              </div>
            </div>
          </article>
        ))}
        {!visible.length && (
          <p className="col-span-full p-8 text-center text-xs opacity-45">
            No references yet. Add the first piece of your direction.
          </p>
        )}
      </div>
      {active && (
        <div className="flex flex-wrap items-center gap-3 border-t border-current/10 px-5 py-4">
          <input
            aria-label="Edit reference title"
            className={input}
            value={active.title}
            onChange={(event) =>
              patch(active.id, { title: event.target.value })
            }
          />
          <button
            className={button}
            onClick={() => {
              update(current.current.filter((tile) => tile.id !== active.id));
              setSelected(null);
            }}
          >
            Remove reference
          </button>
          {active.type === "palette" &&
            (active.colors ?? []).map((color, i) => (
              <button
                key={i}
                className={button}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(color);
                    setNotice(`${color} copied`);
                  } catch {
                    setNotice(
                      "Clipboard unavailable. Select the color label to copy manually.",
                    );
                  }
                }}
              >
                {color}
              </button>
            ))}
          <button
            aria-label="Close reference details"
            className="ml-auto p-1"
            onClick={() => setSelected(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}
      <footer
        role="status"
        className="border-t border-current/[0.07] px-5 py-3 text-[10px] opacity-40"
      >
        {notice ||
          `${visible.length} references · Drag to reorder, or use the arrow controls`}
      </footer>
    </Frame>
  );
}
export default MoodBoardCanvas;
