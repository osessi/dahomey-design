"use client";

/**
 * Threaded Replies, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { Layers, MessageSquare, ThumbsUp, Reply, X, Send } from "lucide-react";
import { Rosette as Check } from "../kit/rosette";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function Frame({
  name,
  title,
  description,
  theme,
  className,
  toolbar,
  sidebar,
  children,
}: {
  name: string;
  title: string;
  description: string;
  theme: "dark" | "light";
  className?: string;
  toolbar?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const dark = theme === "dark";
  return (
    <section
      aria-label={name}
      className={twMerge(
        clsx(
          "mx-auto w-full max-w-[1100px] overflow-hidden rounded-xl border font-sans antialiased ",
          className,
        ),
      )}
      style={
        {
          background: dark ? "var(--surface-2)" : "var(--surface-1)",
          color: dark ? "var(--foreground)" : "var(--foreground)",
          borderColor: dark ? "color-mix(in srgb, var(--foreground) 7.8%, transparent)" : "color-mix(in srgb, var(--foreground) 9.4%, transparent)",
          "--board-panel": dark ? "var(--surface-2)" : "var(--background)",
          "--board-canvas": dark ? "var(--surface-2)" : "var(--surface-1)",
          "--board-input": dark ? "var(--surface-3)" : "var(--surface-2)",
          "--board-accent": dark ? "var(--brand-2)" : "var(--brand-2)",
        } as React.CSSProperties
      }
    >
      <header className="flex h-12 items-center justify-between gap-3 border-b border-current/[0.07] px-4 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="flex size-5 items-center justify-center rounded bg-brand-2 text-[10px] font-semibold text-background">
            a
          </span>
          <span className="font-medium">Lagune</span>
          <span className="px-2 opacity-20">/</span>
          <Layers size={12} className="opacity-45" />
          <span className="opacity-65">{name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[10px] opacity-35 sm:block">
            Product workspace
          </span>
          <span className="flex size-5 items-center justify-center rounded-full bg-current/5 text-[8px] opacity-60">
            AL
          </span>
        </div>
      </header>
      <div
        className={
          sidebar
            ? "grid min-w-0 md:grid-cols-[184px_minmax(0,1fr)]"
            : "min-w-0"
        }
      >
        {sidebar && (
          <aside className="border-b border-current/[0.07] bg-foreground/[0.025] px-3 py-4 md:border-b-0 md:border-r">
            {sidebar}
          </aside>
        )}
        <div className="min-w-0">
          <div className="px-5 pb-4 pt-5 sm:px-7">
            <h2 className="text-[17px] font-semibold tracking-[-0.025em]">
              {title}
            </h2>
            <p className="mt-1 text-[11px] leading-relaxed opacity-45">
              {description}
            </p>
          </div>
          {toolbar && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/[0.07] px-5 pb-3 sm:px-7">
              {toolbar}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}
const button =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-current/10 px-2.5 py-1.5 text-[11px] transition-colors hover:bg-current/5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-25";
const primary =
  "inline-flex items-center justify-center gap-1.5 rounded-md border border-background/15 bg-brand-2 px-3 py-1.5 text-[11px] font-medium text-background hover:bg-brand-2 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2";
const input =
  "min-w-0 rounded-md border border-current/10 bg-[var(--board-input)] px-3 py-2 text-xs outline-none focus:border-brand-2";

function Avatar({ name, color = "var(--brand-2)" }: { name: string; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-7 shrink-0 items-center justify-center rounded-md border text-[9px] font-medium"
      style={{ color, background: `color-mix(in srgb, ${color} 9.4%, transparent)`, borderColor: `color-mix(in srgb, ${color} 12.5%, transparent)` }}
    >
      {name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}

export interface ThreadMessage {
  id: string;
  parentId?: string;
  author: string;
  text: string;
  time: string;
  likes: number;
}
export interface ThreadedRepliesProps {
  title?: string;
  theme?: "dark" | "light";
  initialMessages?: ThreadMessage[];
  onMessagesChange?: (messages: ThreadMessage[]) => void;
  initialResolved?: boolean;
  onResolvedChange?: (resolved: boolean) => void;
  currentUser?: string;
  className?: string;
}
const seed: ThreadMessage[] = [
  {
    id: "t1",
    author: "Mireille Tchibozo",
    text: "The quieter direction is starting to feel right. Can we keep the primary action visible, but let the content do more of the talking?",
    time: "24 min ago",
    likes: 3,
  },
  {
    id: "t2",
    parentId: "t1",
    author: "Fatou Hounsa",
    text: "Agreed. I reduced the contrast on the secondary controls and tightened the spacing. The updated frame is ready for another look.",
    time: "18 min ago",
    likes: 2,
  },
  {
    id: "t3",
    parentId: "t2",
    author: "Ulrich Hounsa",
    text: "This also makes the keyboard order much clearer. I'll check the focus states in both themes.",
    time: "12 min ago",
    likes: 1,
  },
  {
    id: "t4",
    parentId: "t1",
    author: "Estelle Codjia",
    text: "Let's ship the smaller version first and learn from the next round of feedback.",
    time: "5 min ago",
    likes: 2,
  },
];
export function ThreadedReplies({
  title = "Workspace navigation",
  theme: themeProp,
  initialMessages = seed,
  onMessagesChange,
  initialResolved = false,
  onResolvedChange,
  currentUser = "You",
  className,
}: ThreadedRepliesProps) {
  const theme = useMode(themeProp);
  const [messages, setMessages] = React.useState(() =>
    initialMessages.map((message) => ({ ...message })),
  );
  const [resolved, setResolved] = React.useState(initialResolved);
  const [liked, setLiked] = React.useState<string[]>([]);
  const [collapsed, setCollapsed] = React.useState<string[]>([]);
  const [replyTo, setReplyTo] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const current = React.useRef(messages);
  const update = (next: ThreadMessage[]) => {
    current.current = next;
    setMessages(next);
    onMessagesChange?.(next);
  };
  const toggleResolved = () => {
    setResolved(!resolved);
    onResolvedChange?.(!resolved);
  };
  const reply = (message: ThreadMessage) => {
    setReplyTo(message.id);
    setCollapsed((values) => values.filter((id) => id !== message.id));
    textarea.current?.focus();
  };
  const like = (message: ThreadMessage) => {
    const has = liked.includes(message.id);
    update(
      current.current.map((item) =>
        item.id === message.id
          ? { ...item, likes: Math.max(0, item.likes + (has ? -1 : 1)) }
          : item,
      ),
    );
    setLiked((values) =>
      has ? values.filter((id) => id !== message.id) : [...values, message.id],
    );
  };
  const ids = new Set(messages.map((message) => message.id));
  const roots = messages.filter(
    (message) => !message.parentId || !ids.has(message.parentId),
  );
  const target = messages.find((message) => message.id === replyTo);
  const render = (
    message: ThreadMessage,
    depth: number,
    ancestors: string[],
  ): React.ReactNode => {
    if (ancestors.includes(message.id)) return null;
    const children = messages.filter((item) => item.parentId === message.id);
    return (
      <article
        key={message.id}
        aria-label={`Message by ${message.author}`}
        className={
          depth
            ? depth <= 3
              ? "mt-4 border-l border-current/10 pl-3 sm:pl-5"
              : "mt-4"
            : "py-5"
        }
      >
        <div className="flex items-start gap-2.5">
          <Avatar
            name={message.author}
            color={depth % 2 ? "var(--brand-3)" : "var(--brand-2)"}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[11px] font-medium">{message.author}</h3>
              {message.author === currentUser && (
                <span className="text-[9px] text-[var(--board-accent)]">
                  You
                </span>
              )}
              <span className="text-[10px] opacity-30">{message.time}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-[12px] leading-[1.8] opacity-75">
              {message.text}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                aria-label={`${liked.includes(message.id) ? "Unlike" : "Like"} message by ${message.author}`}
                aria-pressed={liked.includes(message.id)}
                onClick={() => like(message)}
                className="flex items-center gap-1.5 rounded border border-current/10 px-2 py-1 text-[10px]"
                style={{
                  color: liked.includes(message.id)
                    ? "var(--board-accent)"
                    : undefined,
                }}
              >
                <ThumbsUp size={11} />
                {message.likes}
              </button>
              <button
                disabled={resolved}
                onClick={() => reply(message)}
                aria-label={`Reply to ${message.author}`}
                className="flex items-center gap-1 text-[10px] opacity-45 hover:opacity-100 disabled:opacity-20"
              >
                <Reply size={11} /> Reply
              </button>
              {children.length > 0 && (
                <button
                  aria-expanded={!collapsed.includes(message.id)}
                  onClick={() =>
                    setCollapsed((values) =>
                      values.includes(message.id)
                        ? values.filter((id) => id !== message.id)
                        : [...values, message.id],
                    )
                  }
                  className="text-[10px] opacity-40"
                >
                  {collapsed.includes(message.id) ? "Show" : "Hide"}{" "}
                  {children.length}{" "}
                  {children.length === 1 ? "reply" : "replies"}
                </button>
              )}
              {message.author === currentUser && (
                <button
                  aria-label="Delete your reply"
                  onClick={() => {
                    update(
                      current.current
                        .filter((item) => item.id !== message.id)
                        .map((item) =>
                          item.parentId === message.id
                            ? { ...item, parentId: message.parentId }
                            : item,
                        ),
                    );
                    if (replyTo === message.id) setReplyTo(null);
                  }}
                  className="text-[10px] opacity-35"
                >
                  Delete
                </button>
              )}
            </div>
            {!collapsed.includes(message.id) &&
              children.map((child) =>
                render(child, depth + 1, [...ancestors, message.id]),
              )}
          </div>
        </div>
      </article>
    );
  };
  return (
    <Frame
      name="Discussion"
      title={title}
      description="DES-142 · Design review · Product experience"
      theme={theme}
      className={className}
      toolbar={
        <>
          <div className="flex items-center gap-2 text-[10px]">
            <MessageSquare size={13} className="opacity-45" />
            <span>Design review</span>
            <span className="ml-1 rounded border border-current/10 px-1.5 py-0.5 opacity-40">
              {messages.length} messages
            </span>
          </div>
          <button
            className={resolved ? button : primary}
            aria-pressed={resolved}
            onClick={toggleResolved}
          >
            <Check size={12} />
            {resolved ? "Reopen discussion" : "Resolve discussion"}
          </button>
        </>
      }
    >
      <div className="bg-[var(--board-canvas)] px-5 sm:px-8">
        <div className="border-b border-current/[0.07] py-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px]">
            <span className="flex items-center gap-1.5 rounded border border-current/10 px-2 py-1">
              <span className="size-1.5 rounded-full bg-primary" /> In review
            </span>
            <span className="rounded border border-current/10 px-2 py-1 opacity-50">
              Improvement
            </span>
          </div>
          <h3 className="text-[21px] font-semibold tracking-[-0.035em]">
            Make room for the work.
          </h3>
          <p className="mt-3 max-w-xl text-[12px] leading-[1.8] opacity-60">
            Refine the navigation hierarchy so projects feel easier to find and
            secondary actions stay out of the way.
          </p>
          <div className="mt-5 flex items-center gap-2 text-[10px]">
            <span className="opacity-35">Assignee</span>
            <Avatar name="Fatou Hounsa" />
            <span className="opacity-65">Fatou Hounsa</span>
            <span className="mx-2 opacity-15">/</span>
            <span className="opacity-35">Project</span>
            <span className="opacity-65">Workspace v2</span>
          </div>
        </div>
        <div className="flex items-center gap-3 pt-5 text-[11px]">
          <span className="font-medium">Activity</span>
          <span className="text-[10px] opacity-30">
            {messages.length} messages
          </span>
        </div>
        {roots.map((message) => render(message, 0, []))}
        {!messages.length && (
          <p className="py-10 text-center text-xs opacity-40">
            Start a thoughtful conversation.
          </p>
        )}
      </div>
      {resolved ? (
        <div
          role="status"
          className="flex items-center justify-between border-t border-current/10 px-6 py-4 text-[11px]"
        >
          <span className="flex items-center gap-2 text-brand-3">
            <Check size={13} /> This discussion is resolved.
          </span>
          <button className={button} onClick={toggleResolved}>
            Reopen
          </button>
        </div>
      ) : (
        <form
          className="px-5 pb-5 pt-2 sm:px-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            const id = crypto.randomUUID();
            const parentId = target?.id ?? roots[0]?.id;
            update([
              ...current.current,
              {
                id,
                parentId,
                author: currentUser,
                text: draft.trim(),
                time: "Just now",
                likes: 0,
              },
            ]);
            setCollapsed([]);
            setDraft("");
            setReplyTo(null);
          }}
        >
          {target && (
            <div className="mb-2 flex items-center justify-between text-[10px] text-[var(--board-accent)]">
              <span>Replying to {target.author}</span>
              <button
                aria-label="Cancel reply target"
                type="button"
                onClick={() => setReplyTo(null)}
              >
                <X size={12} />
              </button>
            </div>
          )}
          <div className="flex items-start gap-3">
            <Avatar name={currentUser} />
            <div className="min-w-0 flex-1 rounded-lg border border-current/10 bg-transparent p-3 focus-within:border-brand-2/38">
              <textarea
                ref={textarea}
                aria-label="Write a reply"
                required
                maxLength={2000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Add your perspective…"
                className={
                  input +
                  "min-h-20 w-full resize-y border-0 bg-transparent px-0 py-0"
                }
              />
              <div className="mt-2 flex items-center justify-between border-t border-current/[0.07] pt-3">
                <span className="text-[9px] opacity-30">
                  Keep it thoughtful. Keep it moving.
                </span>
                <button
                  className={primary}
                  type="submit"
                  disabled={!draft.trim()}
                >
                  <Send size={11} /> Send reply
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </Frame>
  );
}
export default ThreadedReplies;
