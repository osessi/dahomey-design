"use client";

/**
 * Page Heading, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type MetaIcon = "briefcase" | "pin" | "money" | "calendar" | "users";

export interface PageHeadingProps {
  variant?: "simple" | "meta" | "banner";
  title?: string;
  breadcrumb?: string[];
  meta?: { icon: MetaIcon; label: string }[];
  /** Image behind the banner variant. */
  cover?: string;
  avatar?: string;
  status?: "draft" | "published";
  link?: string;
  onTitleChange?: (title: string) => void;
  onPublish?: (published: boolean) => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", hover: "color-mix(in srgb, var(--foreground) 4%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", pop: "var(--surface-2)", shadow: "var(--foreground) 80%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", hover: "color-mix(in srgb, var(--foreground) 3%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", pop: "var(--surface-1)", shadow: "var(--foreground) 25%, transparent)" },
};
const ICONS: Record<MetaIcon, string> = {
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  pin: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  money: "M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 10v.01M18 14v.01",
  calendar: "M8 3v3m8-3v3M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z",
  users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm13 9v-1a4 4 0 0 0-3-3.9",
};
const DEFAULT_META: { icon: MetaIcon; label: string }[] = [
  { icon: "briefcase", label: "Full-time" },
  { icon: "pin", label: "Berlin or remote" },
  { icon: "money", label: "€85k – €110k" },
  { icon: "calendar", label: "Closes 30 Nov" },
];

export function PageHeading({ variant = "meta", title: titleProp = "Senior Product Designer", breadcrumb = ["Jobs", "Design"], meta = DEFAULT_META, cover = "/demo-media/photos/pervenche.webp", avatar = "/demo-media/avatars/bot-kinetic.webp", status: statusProp = "draft", link = "https://example.com/jobs/senior-product-designer", onTitleChange, onPublish, theme: themeProp, className }: PageHeadingProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [title, setTitle] = React.useState(titleProp);
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(titleProp);
  const [status, setStatus] = React.useState(statusProp);
  const [copied, setCopied] = React.useState(false);
  const [more, setMore] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const editBtn = React.useRef<HTMLButtonElement>(null);
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  React.useEffect(() => {
    if (!more) return;
    const down = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-more]") && setMore(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [more]);

  const commit = () => {
    const v = draft.trim();
    setEditing(false);
    if (v && v !== title) {
      setTitle(v);
      onTitleChange?.(v);
    } else setDraft(title);
    requestAnimationFrame(() => editBtn.current?.focus());
  };
  const copy = () => {
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  const togglePublish = () => {
    const next = status === "draft" ? "published" : "draft";
    setStatus(next);
    onPublish?.(next === "published");
  };
  const focusInput = React.useCallback((el: HTMLInputElement | null) => {
    el?.focus();
    el?.select();
  }, []);

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const ghost = cn("flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border bg-transparent px-3 text-[13px]", focus);
  const published = status === "published";

  const titleEl = editing ? (
    <form
      className="min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
    >
      <label htmlFor={`${uid}-title`} className="sr-only">
        Page title
      </label>
      <input
        id={`${uid}-title`}
        ref={focusInput}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setDraft(title);
            setEditing(false);
            requestAnimationFrame(() => editBtn.current?.focus());
          }
        }}
        className={cn("w-full rounded-lg border bg-transparent px-2 py-1 text-[24px] font-semibold tracking-[-0.02em] @[640px]:text-[28px]", focus)}
        style={{ borderColor: p.ring, color: p.text, ...ring }}
      />
    </form>
  ) : (
    <h1 className="m-0 flex min-w-0 items-center gap-2 text-[24px] leading-tight font-semibold tracking-[-0.02em] @[640px]:text-[28px]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={title} className="min-w-0 @[560px]:truncate" initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
          {title}
        </motion.span>
      </AnimatePresence>
      <button ref={editBtn} type="button" onClick={() => setEditing(true)} aria-label="Edit title" className={cn("flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent", focus)} style={{ color: p.faint, ...ring }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
        </svg>
      </button>
    </h1>
  );

  const statusPill = (
    <motion.span layout={!reduce} className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium" style={{ background: p.chip, color: published ? p.green : p.amber }} role="status">
      <span className="relative flex h-1.5 w-1.5">
        {published && !reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: p.green }} />}
        <span className="relative h-1.5 w-1.5 rounded-full" style={{ background: published ? p.green : p.amber }} />
      </span>
      {published ? "Published" : "Draft"}
    </motion.span>
  );

  const actions = (
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" onClick={copy} className={cn(ghost, "hidden @[560px]:flex")} style={{ borderColor: p.border, color: copied ? p.green : p.text, ...ring }} aria-live="polite">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {copied ? <path d="m4 12 5 5L20 6" /> : <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />}
        </svg>
        {copied ? "Copied" : "Copy link"}
      </button>
      <button type="button" className={cn(ghost, "hidden @[720px]:flex")} style={{ borderColor: p.border, color: p.text, ...ring }}>
        Preview
      </button>
      <button type="button" onClick={togglePublish} className={cn("relative h-9 cursor-pointer overflow-hidden rounded-lg border-0 px-3.5 text-[13px] font-medium", focus)} style={{ background: published ? p.chip : p.on, color: published ? p.text : p.onText, ...ring }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={status} className="block" initial={reduce ? false : { y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? undefined : { y: -14, opacity: 0 }} transition={{ duration: 0.16 }}>
            {published ? "Unpublish" : "Publish"}
          </motion.span>
        </AnimatePresence>
      </button>
      <div className="relative @[720px]:hidden" data-more>
        <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={more} onClick={() => setMore((m) => !m)} className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border bg-transparent", focus)} style={{ borderColor: p.border, color: p.muted, ...ring }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
        <AnimatePresence>
          {more && (
            <motion.div initial={reduce ? false : { opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border p-1.5" style={{ background: p.pop, borderColor: p.border, boxShadow: p.shadow }} role="menu">
              {["Copy link", "Preview", "Edit title"].map((l) => (
                <button
                  key={l}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (l === "Copy link") copy();
                    if (l === "Edit title") setEditing(true);
                    setMore(false);
                  }}
                  className={cn("flex w-full cursor-pointer rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-[13px] hover:bg-[var(--ph-h)]", focus)}
                  style={{ color: p.text, ["--ph-h" as string]: p.hover, ...ring }}
                >
                  {l}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  const crumbs = (
    <nav aria-label="Breadcrumb">
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-[12.5px]" style={{ color: p.faint }}>
        {breadcrumb.map((b) => (
          <React.Fragment key={b}>
            <li>
              <a href="#" onClick={(e) => e.preventDefault()} className={cn("rounded no-underline hover:underline", focus)} style={{ color: p.muted, ...ring }}>
                {b}
              </a>
            </li>
            <li aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </li>
          </React.Fragment>
        ))}
        <li aria-current="page" className="max-w-[16rem] truncate">
          {title}
        </li>
      </ol>
    </nav>
  );

  const metaRow = (
    <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[13px]" style={{ color: p.muted }}>
      {meta.map((m) => (
        <li key={m.label} className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: p.faint }}>
            <path d={ICONS[m.icon]} />
          </svg>
          {m.label}
        </li>
      ))}
    </ul>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto max-w-5xl px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        <div className="overflow-hidden rounded-xl border" style={{ background: p.card, borderColor: p.border }}>
          {variant === "banner" && (
            <div className="relative h-36 @[640px]:h-44">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent 40%, ${p.card})` }} />
            </div>
          )}
          <div className={cn("p-5 @[640px]:p-7", variant === "banner" && "-mt-12 pt-0 @[640px]:-mt-14 @[640px]:pt-0")}>
            {variant === "banner" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="relative mb-3 h-20 w-20 rounded-xl border-4 object-cover @[640px]:h-24 @[640px]:w-24" style={{ borderColor: p.card }} />
            )}
            {variant !== "banner" && <div className="mb-3">{crumbs}</div>}
            <div className="flex flex-col gap-4 @[560px]:flex-row @[560px]:items-start @[560px]:justify-between">
              <div className="min-w-0 flex-1">
                {titleEl}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]" style={{ color: p.faint }}>
                  {statusPill}
                  <span>Edited 4 minutes ago</span>
                </div>
                {variant !== "simple" && metaRow}
              </div>
              {actions}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PageHeading;
