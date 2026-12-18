"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatAge } from "@/components/dahomey/ai/ai-core";
import { useNow } from "@/components/dahomey/ai/ai-hooks";
import { AI_CSS, AiIcon, ICON_BUTTON } from "@/components/dahomey/ai/ai-icons";

export type InboxConversation = {
  id: string;
  title: string;
  /** The last message, on one line. */
  preview: string;
  updatedAt: number | string | Date;
  unread?: number;
  pinned?: boolean;
  /** A face: a `BotAvatar`, an `AgentAvatar`, an image. Initials otherwise. */
  avatar?: React.ReactNode;
  /** A line under the title in the thread header: « Agent Gbèto · en ligne ». */
  subtitle?: string;
};

type Filter = "all" | "unread" | "pinned";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Toutes" },
  { id: "unread", label: "Non lues" },
  { id: "pinned", label: "Épinglées" },
];

export type ChatInboxProps = {
  conversations: InboxConversation[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  /** The open conversation's thread (a `ChatThread` with its composer). */
  thread: (conversation: InboxConversation) => React.ReactNode;
  /** The third pane: who, what, files, notes. Omit for two panes. */
  details?: (conversation: InboxConversation) => React.ReactNode;
  /** Title of the list. Default « Conversations ». */
  title?: string;
  /** Actions on the right of the thread header. */
  actions?: (conversation: InboxConversation) => React.ReactNode;
  className?: string;
};

function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return <span className="inline-flex size-full items-center justify-center bg-[color-mix(in_oklab,var(--primary)_22%,var(--surface-3,var(--accent)))] text-[12px] font-semibold">{letters}</span>;
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/**
 * A messaging app in three panes that fit their room, not the window: the conversations
 * (search, filters, unread counts, arrows to move) beside the open thread and its details.
 * Wide, all three show; mid-width, the details slide over the thread; narrow, the list and
 * the thread take turns, with a way back.
 */
export function ChatInbox({ conversations, value, defaultValue = null, onValueChange, thread, details, title = "Conversations", actions, className }: ChatInboxProps) {
  const [inner, setInner] = React.useState<string | null>(defaultValue ?? conversations[0]?.id ?? null);
  const selectedId = value === undefined ? inner : value;
  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  // Narrow: which pane is shown. Mid: whether the details slide over.
  const [pane, setPane] = React.useState<"list" | "thread">(defaultValue ? "thread" : "list");
  // Details: shown by default only when there is room for a third column.
  const [detailsChoice, setDetailsOpen] = React.useState<boolean | null>(null);
  const [wide, setWide] = React.useState(false);
  const detailsOpen = detailsChoice ?? wide;
  const root = React.useRef<HTMLDivElement>(null);
  const rows = React.useRef(new Map<string, HTMLButtonElement>());
  const reduced = useReducedMotion() ?? false;
  const detailsId = React.useId();

  // The panes follow the component's own width (it may live in a sidebar or a dialog).
  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 1100));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shown = conversations
    .filter((c) => (filter === "unread" ? (c.unread ?? 0) > 0 : filter === "pinned" ? c.pinned : true))
    .filter((c) => !query || fold(`${c.title} ${c.preview}`).includes(fold(query)))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const select = (id: string) => {
    setInner(id);
    onValueChange?.(id);
    setPane("thread");
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End", "j", "k"].includes(e.key)) return;
    if ((e.target as HTMLElement).tagName === "INPUT" && (e.key === "j" || e.key === "k")) return;
    e.preventDefault();
    const at = shown.findIndex((c) => c.id === selectedId);
    const next = e.key === "Home" ? 0 : e.key === "End" ? shown.length - 1 : Math.min(shown.length - 1, Math.max(0, at + (e.key === "ArrowDown" || e.key === "j" ? 1 : -1)));
    const c = shown[next];
    if (!c) return;
    setInner(c.id);
    onValueChange?.(c.id);
    rows.current.get(c.id)?.focus();
  };

  const now = useNow();

  const unreadTotal = conversations.reduce((n, c) => n + (c.unread ?? 0), 0);
  const showDetails = Boolean(details && selected && detailsOpen);

  return (
    <div ref={root} data-slot="chat-inbox" className={cn("@container relative flex h-full min-h-0 overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--background)_45%,var(--surface-1,var(--card)))]", className)}>
      <style>{AI_CSS}</style>
      {/* List */}
      <nav
        aria-label={title}
        onKeyDown={onListKey}
        className={cn("min-h-0 w-full flex-col @2xl:flex @2xl:w-[280px] @2xl:shrink-0 @2xl:bg-[var(--surface-1,var(--card))]", pane === "list" ? "flex" : "hidden")}
      >
        <div className="flex items-center gap-2 px-4 pt-4 pb-3">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
          {unreadTotal > 0 && <span className="font-mono text-[11px] text-muted-foreground">{unreadTotal} non lus</span>}
        </div>
        <div className="px-3">
          <label className="flex h-9 items-center gap-2 rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 focus-within:ring-2 focus-within:ring-ring">
            <AiIcon name="search" className="size-3.5 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Chercher une conversation" placeholder="Chercher" className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground" />
          </label>
          <div role="group" aria-label="Filtrer" className="mt-2 flex gap-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className="h-7 cursor-pointer rounded-md px-2.5 text-[12.5px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-[var(--surface-3,var(--accent))] aria-pressed:text-foreground motion-reduce:transition-none"
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-2 min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {shown.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-muted-foreground">Aucune conversation</li>}
          {shown.map((c) => {
            const current = c.id === selectedId;
            const unread = (c.unread ?? 0) > 0;
            return (
              <li key={c.id}>
                <button
                  ref={(el) => {
                    if (el) rows.current.set(c.id, el);
                    else rows.current.delete(c.id);
                  }}
                  type="button"
                  aria-current={current ? "true" : undefined}
                  tabIndex={current || (!selected && c === shown[0]) ? 0 : -1}
                  onClick={() => select(c.id)}
                  className="group/row relative flex w-full cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2.5 text-left outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current]:bg-[var(--surface-2,var(--muted))] motion-reduce:transition-none"
                >
                  <span className="relative mt-0.5 inline-flex size-9 shrink-0 overflow-hidden rounded-full">{c.avatar ?? <Initials name={c.title} />}</span>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className={cn("truncate text-[13.5px]", unread ? "font-semibold" : "font-medium")}>{c.title}</span>
                      {c.pinned && <AiIcon name="pin" className="size-3 text-muted-foreground" aria-label="Épinglée" />}
                      <span className="ml-auto shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">{now ? formatAge(c.updatedAt, now) : ""}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className={cn("line-clamp-1 text-[12.5px]", unread ? "text-foreground/85" : "text-muted-foreground")}>{c.preview}</span>
                      {unread && (
                        <span className="ml-auto inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10.5px] font-medium text-primary-foreground">
                          {c.unread}
                          <span className="sr-only"> non lus</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Thread */}
      <section aria-label={selected ? selected.title : "Conversation"} className={cn("min-h-0 min-w-0 flex-1 flex-col @2xl:flex", pane === "thread" ? "flex" : "hidden")}>
        {selected ? (
          <>
            <header className="flex h-14 shrink-0 items-center gap-2.5 px-3 @2xl:px-4">
              <button type="button" aria-label="Retour aux conversations" onClick={() => setPane("list")} className={cn(ICON_BUTTON, "@2xl:hidden")}>
                <AiIcon name="chevronLeft" />
              </button>
              <span className="inline-flex size-8 shrink-0 overflow-hidden rounded-full">{selected.avatar ?? <Initials name={selected.title} />}</span>
              <span className="grid min-w-0">
                <span className="truncate text-[14px] font-semibold">{selected.title}</span>
                {selected.subtitle && <span className="truncate text-[12px] text-muted-foreground">{selected.subtitle}</span>}
              </span>
              <span className="ml-auto flex items-center gap-1">
                {actions?.(selected)}
                {details && (
                  <button type="button" aria-label="Détails" aria-expanded={showDetails} aria-controls={detailsId} onClick={() => setDetailsOpen(!detailsOpen)} className={cn(ICON_BUTTON, showDetails && "text-foreground")}>
                    <AiIcon name="panel" />
                  </button>
                )}
              </span>
            </header>
            <div className="min-h-0 flex-1">{thread(selected)}</div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center text-[13px] text-muted-foreground">Choisis une conversation.</div>
        )}
      </section>

      {/* Details: a column when wide, a panel over the thread otherwise. */}
      <AnimatePresence initial={false}>
        {showDetails && selected && (
          <motion.aside
            key="details"
            id={detailsId}
            aria-label="Détails de la conversation"
            initial={reduced ? false : wide ? { opacity: 0 } : { x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : wide ? { opacity: 0 } : { x: 24, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className={cn(
              "min-h-0 flex-col overflow-y-auto bg-[var(--surface-1,var(--card))]",
              wide ? "flex w-[300px] shrink-0" : "absolute inset-y-0 right-0 z-20 flex w-[min(320px,100%)] shadow-[-12px_0_40px_rgb(0_0_0/0.22)]",
              !wide && pane === "list" && "hidden @2xl:flex",
            )}
          >
            <div className="flex h-14 shrink-0 items-center px-4">
              <h3 className="text-[13px] font-semibold">Détails</h3>
              <button type="button" aria-label="Fermer les détails" onClick={() => setDetailsOpen(false)} className={cn(ICON_BUTTON, "ml-auto")}>
                <AiIcon name="x" />
              </button>
            </div>
            <div className="px-4 pb-4">{details?.(selected)}</div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
