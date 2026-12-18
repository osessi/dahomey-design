/*
 * Shared pieces of the Dahomey application family: the controllable-state hook, the class
 * names of buttons, fields and popups, the rosette, the copy button, the dialog frame, the
 * avatar and the icons. Icons are drawn on a 16 px grid, 1.5 px strokes, round caps.
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { initials } from "@/components/dahomey/app/app-core";

/* ---------------------------------------------------------------- state */

/** A value that is controlled when `value` is given and kept inside otherwise. `onChange` fires either way. */
export function useControllableState<T>(value: T | undefined, defaultValue: T | (() => T), onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      if (Object.is(resolved, current)) return;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, current, onChange],
  );
  return [current, set] as const;
}

/** The width of an element, followed as it changes (0 before the first layout). */
export function useWidth<E extends HTMLElement>(): [React.RefObject<E | null>, number] {
  const ref = React.useRef<E>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // The observer reports the first size right after observe(), then every change.
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** The current time, refreshed every `every` ms, so relative dates stay true while a panel is open. */
export function useNow(every = 30_000): number {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), every);
    return () => window.clearInterval(t);
  }, [every]);
  return now;
}

const noop = () => () => {};
/** Whether the keyboard is an Apple one (⌘) rather than Ctrl; false on the server. */
export function useIsApple(): boolean {
  return React.useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent),
    () => false,
  );
}

/* -------------------------------------------------------------- classes */

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

const BUTTON_BASE =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none [&_svg]:shrink-0";

export const PRIMARY = cn(BUTTON_BASE, FOCUS, "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]");
export const SECONDARY = cn(BUTTON_BASE, FOCUS, "bg-surface-2 text-foreground hover:bg-surface-3");
export const GHOST = cn(BUTTON_BASE, FOCUS, "px-2 text-muted-foreground hover:bg-surface-2 hover:text-foreground");
export const DANGER = cn(BUTTON_BASE, FOCUS, "bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--destructive),black_12%)]");
export const DANGER_GHOST = cn(BUTTON_BASE, FOCUS, "px-2 text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)] hover:bg-[color-mix(in_oklab,var(--destructive)_14%,transparent)]");
export const ICON_BUTTON = cn(
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  FOCUS,
);

/** The field surface of Dahomey inputs: a translucent tone, no border, crisp focus ring. */
export const FIELD =
  "h-9 w-full min-w-0 rounded-md bg-input/60 px-3 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const LABEL = "text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase";

/** A floating surface: popover tone with a hairline ring, a neutral drop and a quick scale-in. */
export const POPUP =
  "origin-(--transform-origin) rounded-xl bg-popover text-popover-foreground shadow-[0_16px_40px_-16px_rgb(0_0_0/0.5)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";

/** A quiet pill: tinted, no border. */
export const PILL = "inline-flex h-5 items-center gap-1 rounded-full bg-surface-2 px-2 text-[11px] font-medium whitespace-nowrap text-muted-foreground";

/** A tone for a status: the colour at 16 % behind its text. */
export function tone(color: string): React.CSSProperties {
  return { color: `color-mix(in oklab, ${color}, var(--foreground) 38%)`, backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` };
}

/* ------------------------------------------------------------- feedback */

/** A visually hidden polite live region; set `message` to announce it. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {message}
    </span>
  );
}

function rosettePath() {
  const LOBES = 8;
  const r = (n: number) => Math.round(n * 100) / 100;
  const point = (i: number) => {
    const a = ((i + 0.5) * 2 * Math.PI) / LOBES - Math.PI / 2;
    return `${r(12 + 9.6 * Math.cos(a))} ${r(12 + 9.6 * Math.sin(a))}`;
  };
  let d = `M${point(0)}`;
  for (let i = 1; i <= LOBES; i++) d += `A4 4 0 0 1 ${point(i)}`;
  return `${d}Z`;
}
export const ROSETTE_PATH = rosettePath();

/**
 * The Dahomey confirmation mark: an eight-lobe rosette in --primary, its check drawn in.
 * `animate` plays the entrance (scale and turn, then the check); nothing moves under reduced motion.
 */
export function Rosette({ size = 16, animate = false, className, color = "var(--primary)" }: { size?: number; animate?: boolean; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0 overflow-visible", animate && "dh-app-rosette", className)}>
      {animate && (
        <style>{`.dh-app-rosette{animation:dh-app-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-app-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-app-chk .35s ease-out .25s forwards}@keyframes dh-app-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-app-chk{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.dh-app-rosette,.dh-app-rosette path+path{animation:none;stroke-dashoffset:0}}`}</style>
      )}
      <path d={ROSETTE_PATH} fill={color} style={{ transformOrigin: "12px 12px" }} />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Copies a text; says « Copié » with a rosette for 1.6 s, and tells a screen reader. */
export function CopyButton({ text, label = "Copier", copiedLabel = "Copié", className, onCopied }: { text: string; label?: string; copiedLabel?: string; className?: string; onCopied?: () => void }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className={cn(SECONDARY, "min-w-[88px]", className)}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(
          () => {
            setCopied(true);
            onCopied?.();
          },
          () => setCopied(false),
        );
      }}
    >
      {copied ? <Rosette size={14} animate /> : <Icon.copy />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}

/** A round avatar: the picture, or initials on a tint picked from the name. */
export function Avatar({ name, src, size = 28, className }: { name: string; src?: string; size?: number; className?: string }) {
  const tints = ["var(--primary)", "var(--brand-2)", "var(--brand-3)"];
  const hash = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const tint = tints[hash % tints.length];
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold select-none", className)}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.38)), ...tone(tint) }}
    >
      {/* A plain img: the item installs into any React project, not only Next. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

/* --------------------------------------------------------------- dialog */

/**
 * The family's modal frame on Base UI Dialog: a solid popover surface, a title, an optional
 * description, the body and a footer. Focus is trapped, Esc closes, focus returns to the trigger.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = "md",
  container,
  role,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  container?: HTMLElement | null;
  /** `alertdialog` for a destructive confirmation. */
  role?: "dialog" | "alertdialog";
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => onOpenChange(o)}>
      <Dialog.Portal container={container ?? undefined}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/45 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Dialog.Popup
          role={role}
          className={cn(
            POPUP,
            "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-surface-1",
            size === "sm" ? "max-w-[420px]" : size === "md" ? "max-w-[520px]" : "max-w-[680px]",
          )}
        >
          <div className="px-5 pt-5 pb-1">
            <Dialog.Title className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">{title}</Dialog.Title>
            {description && <Dialog.Description className="mt-1 text-[13px] leading-relaxed text-pretty text-muted-foreground">{description}</Dialog.Description>}
          </div>
          {children ? <div className="min-h-0 overflow-y-auto px-5 py-4">{children}</div> : <div className="h-3" />}
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 bg-surface-2/50 px-5 py-3">{footer}</div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** A label, its control and a hint or an error under it. */
export function Field({ id, label, hint, error, optional, children }: { id: string; label: React.ReactNode; hint?: React.ReactNode; error?: string | null; optional?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-[13px] font-medium text-foreground">
        {label}
        {optional && <span className="text-[12px] font-normal text-muted-foreground">{optional}</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[12px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[12px] leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- icons */

type IconProps = { className?: string };
const svg = (path: React.ReactNode) =>
  function AppIcon({ className }: IconProps) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", className)}>
        {path}
      </svg>
    );
  };

export const Icon = {
  sidebar: svg(
    <>
      <rect x="2" y="2.5" width="12" height="11" rx="2" />
      <path d="M6 2.5v11" />
    </>,
  ),
  menu: svg(<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />),
  close: svg(<path d="m4 4 8 8M12 4l-8 8" />),
  chevronDown: svg(<path d="m4 6 4 4 4-4" />),
  chevronRight: svg(<path d="m6 4 4 4-4 4" />),
  chevronLeft: svg(<path d="m10 4-4 4 4 4" />),
  chevronsUpDown: svg(<path d="m5 6 3-3 3 3M5 10l3 3 3-3" />),
  arrowRight: svg(<path d="M3 8h10M9 4l4 4-4 4" />),
  arrowLeft: svg(<path d="M13 8H3M7 4 3 8l4 4" />),
  plus: svg(<path d="M8 3v10M3 8h10" />),
  search: svg(
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3 3" />
    </>,
  ),
  bell: svg(<path d="M4 6.5a4 4 0 0 1 8 0c0 3.5 1.5 4.75 1.5 4.75h-11S4 10 4 6.5ZM6.5 13.5a1.6 1.6 0 0 0 3 0" />),
  bellOff: svg(<path d="M2 2l12 12M5.2 3.9A4 4 0 0 1 12 6.5c0 1.5.3 2.6.6 3.3M11.3 11.25H2.5S4 10 4 6.5M6.5 13.5a1.6 1.6 0 0 0 3 0" />),
  home: svg(<path d="M2.5 7 8 2.5 13.5 7v5.5a1 1 0 0 1-1 1h-3v-4h-3v4h-3a1 1 0 0 1-1-1V7Z" />),
  inbox: svg(<path d="M2 9h3.5l1 1.75h3L10.5 9H14M3.6 3.5h8.8L14 9v3.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9l1.6-5.5Z" />),
  users: svg(
    <>
      <circle cx="6" cy="5.5" r="2.25" />
      <path d="M2 13c.4-2.2 2-3.5 4-3.5s3.6 1.3 4 3.5M10.5 3.4a2.25 2.25 0 0 1 0 4.2M12 9.8c1 .5 1.7 1.6 2 3.2" />
    </>,
  ),
  user: svg(
    <>
      <circle cx="8" cy="5.5" r="2.5" />
      <path d="M3 13.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" />
    </>,
  ),
  settings: svg(
    <>
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1.75v1.5M8 12.75v1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M1.75 8h1.5M12.75 8h1.5M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05" />
    </>,
  ),
  chart: svg(<path d="M2.5 13.5h11M4.5 11V7.5M8 11V4M11.5 11V9" />),
  folder: svg(<path d="M2 4.5a1 1 0 0 1 1-1h3l1.5 1.5H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4.5Z" />),
  calendar: svg(
    <>
      <rect x="2" y="3" width="12" height="10.5" rx="2" />
      <path d="M2 6.5h12M5.5 1.75v2.5M10.5 1.75v2.5" />
    </>,
  ),
  message: svg(<path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v6A1.5 1.5 0 0 1 12 11.5H6.5L3.5 14v-2.5H4A1.5 1.5 0 0 1 2.5 10V4Z" />),
  mail: svg(
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.75" />
      <path d="m2.5 4.5 5.5 4 5.5-4" />
    </>,
  ),
  phone: svg(
    <>
      <rect x="4.5" y="1.75" width="7" height="12.5" rx="1.75" />
      <path d="M7.25 11.75h1.5" />
    </>,
  ),
  sms: svg(<path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v6A1.5 1.5 0 0 1 12 11.5H6.5L3.5 14v-2.5H4A1.5 1.5 0 0 1 2.5 10V4ZM5.5 7h.01M8 7h.01M10.5 7h.01" />),
  key: svg(
    <>
      <circle cx="5.25" cy="10.75" r="2.75" />
      <path d="m7.25 8.75 5.5-5.5M10.75 5.25l1.5 1.5M9.25 6.75l1.25 1.25" />
    </>,
  ),
  webhook: svg(
    <>
      <path d="M6.3 5.4a2.25 2.25 0 1 1 3.4 1.6L8 10" />
      <path d="M4.3 9.5a2.25 2.25 0 1 0 2.2 3.25h4" />
      <path d="M10.5 12.75a2.25 2.25 0 1 0-.8-4.35L7.6 5" />
    </>,
  ),
  shield: svg(<path d="M8 1.75 13 3.5v4c0 3.2-2.1 5.6-5 6.75C5.1 13.1 3 10.7 3 7.5v-4l5-1.75Z" />),
  lock: svg(
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.75" />
      <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
    </>,
  ),
  copy: svg(
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.75a1.25 1.25 0 0 0-1.25-1.25h-5.5A1.25 1.25 0 0 0 2.5 3.75v5.5a1.25 1.25 0 0 0 1.25 1.25H5.5" />
    </>,
  ),
  refresh: svg(<path d="M13.25 7.5a5.25 5.25 0 0 0-9.6-2.5M2.75 8.5a5.25 5.25 0 0 0 9.6 2.5M13.5 2.5V5h-2.5M2.5 13.5V11H5" />),
  trash: svg(<path d="M2.75 4h10.5M6.25 4V2.75h3.5V4M4 4l.6 8.4a1.25 1.25 0 0 0 1.25 1.1h4.3a1.25 1.25 0 0 0 1.25-1.1L12 4" />),
  edit: svg(<path d="M10.5 2.75 13.25 5.5 5.5 13.25H2.75V10.5L10.5 2.75Z" />),
  eye: svg(
    <>
      <path d="M1.75 8S4 3.5 8 3.5 14.25 8 14.25 8 12 12.5 8 12.5 1.75 8 1.75 8Z" />
      <circle cx="8" cy="8" r="2" />
    </>,
  ),
  more: svg(
    <>
      <circle cx="3.5" cy="8" r=".75" fill="currentColor" />
      <circle cx="8" cy="8" r=".75" fill="currentColor" />
      <circle cx="12.5" cy="8" r=".75" fill="currentColor" />
    </>,
  ),
  warning: svg(<path d="M8 6v3M8 11.25h.01M6.9 2.6 1.9 11.4a1.25 1.25 0 0 0 1.1 1.85h10a1.25 1.25 0 0 0 1.1-1.85L9.1 2.6a1.25 1.25 0 0 0-2.2 0Z" />),
  info: svg(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7.25v3.5M8 5.25h.01" />
    </>,
  ),
  check: svg(<path d="m3 8.5 3.25 3.25L13 5" />),
  send: svg(<path d="M13.5 2.5 7 9M13.5 2.5 9.5 13.5 7 9 2.5 6.5l11-4Z" />),
  download: svg(<path d="M8 2.5v8M5 7.5l3 3 3-3M2.5 10v1.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10" />),
  archive: svg(
    <>
      <rect x="2" y="3" width="12" height="3" rx="1" />
      <path d="M3 6v6.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6M6.5 8.5h3" />
    </>,
  ),
  save: svg(<path d="M3 2.5h8l2.5 2.5v8a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V3.5a1 1 0 0 1 .5-1ZM5 2.5v3h5v-3M5 14v-4h6v4" />),
  sparkle: svg(<path d="M8 2v3M8 11v3M2 8h3M11 8h3M4 4l1.75 1.75M10.25 10.25 12 12M12 4l-1.75 1.75M5.75 10.25 4 12" />),
  globe: svg(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M2 8h12M8 2c1.6 1.7 2.4 3.7 2.4 6s-.8 4.3-2.4 6c-1.6-1.7-2.4-3.7-2.4-6S6.4 3.7 8 2Z" />
    </>,
  ),
  moon: svg(<path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" />),
  logout: svg(<path d="M6 2.75H4a1.25 1.25 0 0 0-1.25 1.25v8A1.25 1.25 0 0 0 4 13.25h2M10.5 11l3-3-3-3M13.5 8H6.5" />),
  clock: svg(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.75V8l2 1.5" />
    </>,
  ),
  dot: svg(<circle cx="8" cy="8" r="2" fill="currentColor" stroke="none" />),
  filter: svg(<path d="M2.5 4h11M4.5 8h7M6.5 12h3" />),
  bolt: svg(<path d="M9 1.75 3.5 9h4L7 14.25 12.5 7h-4L9 1.75Z" />),
  card: svg(
    <>
      <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.75" />
      <path d="M1.75 6.5h12.5M4.5 10h2" />
    </>,
  ),
};

export type AppIconName = keyof typeof Icon;
