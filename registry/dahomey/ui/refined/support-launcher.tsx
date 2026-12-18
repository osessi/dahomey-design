"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { clockTime, normalize, type Locale } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Initials, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type SupportMessage = { id: string; from: "me" | "team"; text: string; /** ISO date. */ at: string; author?: string };
export type SupportArticle = { id: string; title: string; summary?: string; href: string };

const TEXT = {
  fr: {
    open: "Ouvrir l'aide",
    close: "Fermer l'aide",
    tabs: { chat: "Messages", help: "Aide" },
    sections: "Sections de l'aide",
    online: "En ligne",
    reply: (s: string) => `Réponse en général ${s}`,
    placeholder: "Écris ton message…",
    send: "Envoyer",
    search: "Chercher dans l'aide",
    none: "Aucun article ne correspond. Écris-nous, on répond.",
    you: "Toi",
    unread: (n: number) => `${n} message${n > 1 ? "s" : ""} non lu${n > 1 ? "s" : ""}`,
    sending: "Envoi…",
  },
  en: {
    open: "Open help",
    close: "Close help",
    tabs: { chat: "Messages", help: "Help" },
    sections: "Help sections",
    online: "Online",
    reply: (s: string) => `Usually replies ${s}`,
    placeholder: "Write your message…",
    send: "Send",
    search: "Search help",
    none: "No article matches. Write to us, we reply.",
    you: "You",
    unread: (n: number) => `${n} unread message${n > 1 ? "s" : ""}`,
    sending: "Sending…",
  },
};

/**
 * A support launcher: a round button in a corner with its unread count that opens a panel with
 * two tabs, the conversation with the team (who is there, how fast they usually reply, a
 * composer; Enter sends, Shift+Enter breaks the line) and the help articles with their search.
 * Not a modal: the page stays usable. Escape closes and focus goes back to the button. Plug any
 * chat backend in through `onSend` and `messages`.
 */
export function SupportLauncher({
  messages,
  onSend,
  articles = [],
  team = [],
  replyTime = "en moins de 2 h",
  greeting,
  unread = 0,
  position = "fixed",
  defaultOpen = false,
  locale = "fr",
  className,
}: {
  messages: SupportMessage[];
  /** Sends a message; the panel shows it as sending until the promise settles. */
  onSend: (text: string) => void | Promise<void>;
  articles?: SupportArticle[];
  /** The names shown in the header, first ones first. */
  team?: string[];
  replyTime?: string;
  greeting?: React.ReactNode;
  unread?: number;
  /** Fixed to the window, or absolute inside a positioned container. */
  position?: "fixed" | "absolute";
  /** Open on the first render (a demo, a help page). */
  defaultOpen?: boolean;
  locale?: Locale;
  className?: string;
}) {
  const t = TEXT[locale];
  const reduced = useReducedMotionPref();
  const [open, setOpen] = React.useState(defaultOpen);
  const [tab, setTab] = React.useState<"chat" | "help">("chat");
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [seen, setSeen] = React.useState(0);
  const button = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLTextAreaElement>(null);
  const list = React.useRef<HTMLOListElement>(null);
  const ids = React.useId();
  const opened = React.useRef(false);
  const badge = open ? 0 : Math.max(0, unread - seen);

  React.useEffect(() => {
    if (!open) return;
    setSeen(unread);
    // Focus moves into the panel only when someone opened it, never on page load.
    if (!opened.current) return;
    const id = requestAnimationFrame(() => (tab === "chat" ? field.current : panel.current?.querySelector<HTMLInputElement>("input"))?.focus());
    return () => cancelAnimationFrame(id);
  }, [open, tab, unread]);
  React.useEffect(() => {
    // Scroll the conversation itself, never the page.
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, open, tab]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await onSend(text);
      setDraft("");
    } finally {
      setSending(false);
    }
  };
  const found = articles.filter((a) => normalize(`${a.title} ${a.summary ?? ""}`).includes(normalize(query)));

  return (
    <div className={cn(position === "fixed" ? "fixed" : "absolute left-4", "right-4 bottom-4 z-40 flex flex-col items-end gap-3 text-foreground", className)}>
      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panel}
            key="panel"
            id={`${ids}-panel`}
            role="dialog"
            aria-modal="false"
            aria-labelledby={`${ids}-title`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformOrigin: "100% 100%" }}
            onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), close())}
            className={cn("grid h-[min(560px,calc(100dvh-7rem))] grid-cols-[minmax(0,1fr)] grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden rounded-xl bg-background shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent),0_24px_60px_-28px_rgb(0_0_0/0.55)]", position === "fixed" ? "w-[min(380px,calc(100vw-2rem))]" : "w-full max-w-[380px]")}
          >
            <div className="grid gap-3 bg-[var(--surface-1,var(--card))] px-4 pt-4 pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-1">
                  <h2 id={`${ids}-title`} className="text-[16px] font-semibold tracking-[-0.015em]">
                    {greeting ?? (locale === "fr" ? "Bonjour, comment peut-on t'aider ?" : "Hi, how can we help?")}
                  </h2>
                  <p className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
                    <span aria-hidden="true" className="size-1.5 rotate-45 bg-primary" />
                    {t.online} · {t.reply(replyTime)}
                  </p>
                </div>
                <button type="button" aria-label={t.close} onClick={close} className={cn("grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
                    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              {team.length ? (
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex shrink-0 -space-x-1.5">
                    {team.slice(0, 3).map((name) => (
                      <span key={name} className="rounded-full ring-2 ring-[var(--surface-1,var(--card))]">
                        <Initials name={name} size={24} />
                      </span>
                    ))}
                  </div>
                  <span className="truncate text-[12px] text-muted-foreground">{team.slice(0, 3).join(", ")}</span>
                </div>
              ) : null}
            </div>

            <div role="tablist" aria-label={t.sections} className="grid grid-cols-2 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-2">
              {(["chat", "help"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  id={`${ids}-tab-${k}`}
                  aria-selected={tab === k}
                  aria-controls={`${ids}-tp-${k}`}
                  tabIndex={tab === k ? 0 : -1}
                  onClick={() => {
                    opened.current = true;
                    setTab(k);
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                    const next = k === "chat" ? "help" : "chat";
                    setTab(next);
                    (e.currentTarget.parentElement?.querySelector(`#${CSS.escape(`${ids}-tab-${next}`)}`) as HTMLElement | null)?.focus();
                  }}
                  className={cn(
                    "relative h-10 text-[13px] text-muted-foreground hover:text-foreground aria-selected:font-medium aria-selected:text-foreground",
                    "after:absolute after:inset-x-6 after:-bottom-px after:h-[1.5px] after:bg-primary after:opacity-0 aria-selected:after:opacity-100",
                    FOCUS,
                  )}
                >
                  {t.tabs[k]}
                </button>
              ))}
            </div>

            {tab === "chat" ? (
              <div id={`${ids}-tp-chat`} role="tabpanel" aria-labelledby={`${ids}-tab-chat`} className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto]">
                <ol ref={list} aria-live="polite" className="grid content-start gap-3 overflow-y-auto px-4 py-4">
                  {messages.map((m) => (
                    <li key={m.id} className={cn("grid max-w-[85%] gap-1", m.from === "me" ? "justify-self-end justify-items-end" : "justify-self-start")}>
                      <span className={cn("rounded-xl px-3 py-2 text-[13.5px] leading-relaxed", m.from === "me" ? "rounded-br-sm bg-foreground text-background" : "rounded-bl-sm bg-[var(--surface-2,var(--muted))]")}>{m.text}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {m.from === "me" ? t.you : (m.author ?? team[0] ?? "")} · <time dateTime={m.at}>{clockTime(m.at, locale)}</time>
                      </span>
                    </li>
                  ))}
                </ol>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void send();
                  }}
                  className="flex items-end gap-2 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-3"
                >
                  <label htmlFor={`${ids}-draft`} className="sr-only">
                    {t.placeholder}
                  </label>
                  <textarea
                    ref={field}
                    id={`${ids}-draft`}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void send();
                      }
                    }}
                    placeholder={t.placeholder}
                    className={cn("max-h-28 min-h-10 min-w-0 flex-1 resize-none rounded-lg bg-[var(--surface-1,var(--card))] px-3 py-2.5 text-[13.5px] leading-snug placeholder:text-muted-foreground [field-sizing:content]", FOCUS)}
                  />
                  <button type="submit" disabled={!draft.trim() || sending} aria-label={sending ? t.sending : t.send} className={cn("grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground disabled:opacity-40", FOCUS)}>
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                      <path d="M8 13V3.5M4 7.5L8 3.5l4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </form>
              </div>
            ) : (
              <div id={`${ids}-tp-help`} role="tabpanel" aria-labelledby={`${ids}-tab-help`} className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
                <div className="p-3">
                  <label htmlFor={`${ids}-search`} className="sr-only">
                    {t.search}
                  </label>
                  <input
                    id={`${ids}-search`}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.search}
                    className={cn("h-10 w-full rounded-lg bg-[var(--surface-1,var(--card))] px-3 text-[13.5px] placeholder:text-muted-foreground", FOCUS)}
                  />
                </div>
                <ul className="grid content-start gap-px overflow-y-auto px-2 pb-3">
                  {found.map((a) => (
                    <li key={a.id}>
                      <a href={a.href} className={cn("group/a grid gap-0.5 rounded-lg px-2.5 py-2.5 hover:bg-[var(--surface-1,var(--card))]", FOCUS)}>
                        <span className="flex items-center justify-between gap-2 text-[13.5px] font-medium">
                          {a.title}
                          <span aria-hidden="true" className="text-muted-foreground transition-transform group-hover/a:translate-x-0.5 motion-reduce:transition-none">
                            →
                          </span>
                        </span>
                        {a.summary ? <span className="line-clamp-2 text-[12.5px] text-muted-foreground">{a.summary}</span> : null}
                      </a>
                    </li>
                  ))}
                  {!found.length ? <li className="px-2.5 py-6 text-center text-[13px] text-muted-foreground">{t.none}</li> : null}
                </ul>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={`${ids}-panel`}
        aria-label={`${open ? t.close : t.open}${badge ? `, ${t.unread(badge)}` : ""}`}
        onClick={() => {
          opened.current = true;
          if (open) close();
          else setOpen(true);
        }}
        className={cn("relative grid size-13 place-items-center rounded-full bg-foreground text-background shadow-[0_12px_30px_-14px_rgb(0_0_0/0.55)] transition-transform hover:scale-[1.04] active:scale-95 motion-reduce:transition-none", FOCUS)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("absolute size-6 transition-[opacity,rotate] duration-200 motion-reduce:transition-none", open ? "rotate-90 opacity-0" : "opacity-100")} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
          <path d="M4.5 6.5a2 2 0 012-2h11a2 2 0 012 2v8a2 2 0 01-2 2H11l-4.5 3.5v-3.5h0a2 2 0 01-2-2z" />
          <path d="M8.5 10.5h7" />
        </svg>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("absolute size-5 transition-[opacity,rotate] duration-200 motion-reduce:transition-none", open ? "opacity-100" : "-rotate-90 opacity-0")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
        {badge ? <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 font-mono text-[10.5px] font-semibold text-primary-foreground ring-2 ring-background tabular-nums">{badge}</span> : null}
      </button>
    </div>
  );
}
