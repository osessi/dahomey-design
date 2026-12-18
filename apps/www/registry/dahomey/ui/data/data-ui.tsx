/*
 * Shared pieces of the Dahomey data components: the controllable-state hook, the class
 * names of buttons, popups and rows, the key caps and the icons. Drawn on a 16 px grid,
 * 1.5 px strokes, round caps.
 */
"use client";

import { Select } from "@base-ui/react/select";
import * as React from "react";
import { cn } from "@/lib/utils";
import { formatShortcut, useIsApple } from "./hotkeys";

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

/* -------------------------------------------------------------- classes */

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

/** A quiet toolbar button: tinted, no border. */
export const TOOL =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-surface-2 px-2.5 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-surface-3 disabled:cursor-not-allowed disabled:opacity-50 data-popup-open:bg-surface-3 motion-reduce:transition-none [&_svg]:shrink-0";

export const GHOST =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 data-popup-open:bg-surface-2 data-popup-open:text-foreground motion-reduce:transition-none [&_svg]:shrink-0";

export const PRIMARY =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--primary),black_12%)] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

/** A floating surface: popover tone with a hairline ring, a neutral drop and a quick scale-in. */
export const POPUP =
  "origin-(--transform-origin) rounded-xl bg-popover text-popover-foreground shadow-[0_12px_32px_-12px_rgb(0_0_0/0.45)] ring-1 ring-border outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none";

/** A row of a list or menu: 32 px, highlighted by tint. */
export const OPTION =
  "relative flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[13px] text-foreground outline-none select-none data-disabled:not-data-[disabled=false]:cursor-not-allowed data-disabled:not-data-[disabled=false]:opacity-50 data-highlighted:bg-accent data-[selected=true]:bg-accent [&_svg]:shrink-0";

export const FIELD =
  "h-8 w-full min-w-0 rounded-md bg-input/60 px-2.5 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none";

export const LABEL = "text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase";

/* ------------------------------------------------------------------ keys */

const CAP =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] bg-[var(--surface-3,var(--accent))] px-1 font-mono text-[11px] leading-none font-medium text-muted-foreground";

/**
 * A shortcut as key caps, written the platform's way (⌘ K on a Mac, Ctrl K elsewhere).
 * A sequence « g i » shows its steps with « puis » between them.
 */
export function Keys({ keys, className, then = "puis" }: { keys: string; className?: string; then?: string }) {
  const apple = useIsApple();
  const steps = formatShortcut(keys, apple);
  return (
    <span className={cn("inline-flex items-center gap-1", className)} aria-hidden="true">
      {steps.map((caps, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-[11px] text-[var(--faint,var(--muted-foreground))]">{then}</span>}
          {caps.map((cap, j) => (
            <kbd key={j} className={CAP}>
              {cap}
            </kbd>
          ))}
        </React.Fragment>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------- polite live */

/** A visually hidden polite live region; set `message` to announce it. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {message}
    </span>
  );
}

/* ----------------------------------------------------------------- icons */

type IconProps = { className?: string };
const svg = (path: React.ReactNode, viewBox = "0 0 16 16") =>
  function Icon({ className }: IconProps) {
    return (
      <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", className)}>
        {path}
      </svg>
    );
  };

export const Icon = {
  chevronDown: svg(<path d="m4 6 4 4 4-4" />),
  chevronRight: svg(<path d="m6 4 4 4-4 4" />),
  chevronLeft: svg(<path d="m10 4-4 4 4 4" />),
  arrowUp: svg(<path d="M8 13V3M4 7l4-4 4 4" />),
  arrowDown: svg(<path d="M8 3v10M4 9l4 4 4-4" />),
  arrowRight: svg(<path d="M3 8h10M9 4l4 4-4 4" />),
  sort: svg(<path d="M5 3v10M2.5 10.5 5 13l2.5-2.5M11 13V3M8.5 5.5 11 3l2.5 2.5" />),
  close: svg(<path d="m4 4 8 8M12 4l-8 8" />),
  plus: svg(<path d="M8 3v10M3 8h10" />),
  minus: svg(<path d="M3 8h10" />),
  search: svg(
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3 3" />
    </>,
  ),
  filter: svg(<path d="M2.5 4h11M4.5 8h7M6.5 12h3" />),
  columns: svg(
    <>
      <rect x="2" y="2.5" width="12" height="11" rx="2" />
      <path d="M6 2.5v11M10 2.5v11" />
    </>,
  ),
  table: svg(
    <>
      <rect x="2" y="2.5" width="12" height="11" rx="2" />
      <path d="M2 6.5h12M2 10h12M6.5 6.5v7" />
    </>,
  ),
  board: svg(
    <>
      <rect x="2" y="2.5" width="3.5" height="11" rx="1" />
      <rect x="6.25" y="2.5" width="3.5" height="7" rx="1" />
      <rect x="10.5" y="2.5" width="3.5" height="9" rx="1" />
    </>,
  ),
  list: svg(<path d="M5.5 4h8M5.5 8h8M5.5 12h8M2.5 4h.01M2.5 8h.01M2.5 12h.01" />),
  eye: svg(
    <>
      <path d="M1.75 8S4 3.5 8 3.5 14.25 8 14.25 8 12 12.5 8 12.5 1.75 8 1.75 8Z" />
      <circle cx="8" cy="8" r="2" />
    </>,
  ),
  eyeOff: svg(<path d="M2 2l12 12M6.6 6.6a2 2 0 0 0 2.8 2.8M4.2 4.7C2.6 5.8 1.75 8 1.75 8S4 12.5 8 12.5c1.3 0 2.4-.4 3.3-1M7 3.6c.3 0 .7-.1 1-.1 4 0 6.25 4.5 6.25 4.5s-.5 1-1.4 2.1" />),
  more: svg(
    <>
      <circle cx="3.5" cy="8" r=".75" fill="currentColor" />
      <circle cx="8" cy="8" r=".75" fill="currentColor" />
      <circle cx="12.5" cy="8" r=".75" fill="currentColor" />
    </>,
  ),
  grip: svg(
    <>
      <circle cx="6" cy="4" r=".6" fill="currentColor" />
      <circle cx="10" cy="4" r=".6" fill="currentColor" />
      <circle cx="6" cy="8" r=".6" fill="currentColor" />
      <circle cx="10" cy="8" r=".6" fill="currentColor" />
      <circle cx="6" cy="12" r=".6" fill="currentColor" />
      <circle cx="10" cy="12" r=".6" fill="currentColor" />
    </>,
  ),
  upload: svg(<path d="M8 10.5V2.5M5 5.5l3-3 3 3M2.5 10v1.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10" />),
  file: svg(
    <>
      <path d="M9 1.75H4.5a1.5 1.5 0 0 0-1.5 1.5v9.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V5.75L9 1.75Z" />
      <path d="M9 1.75v4h4" />
    </>,
  ),
  warning: svg(<path d="M8 6v3M8 11.25h.01M6.9 2.6 1.9 11.4a1.25 1.25 0 0 0 1.1 1.85h10a1.25 1.25 0 0 0 1.1-1.85L9.1 2.6a1.25 1.25 0 0 0-2.2 0Z" />),
  text: svg(<path d="M3 4.5V3h10v1.5M8 3v10M6 13h4" />),
  hash: svg(<path d="M3 6h10M3 10h10M6.5 2.5l-1 11M10.5 2.5l-1 11" />),
  calendar: svg(
    <>
      <rect x="2" y="3" width="12" height="10.5" rx="2" />
      <path d="M2 6.5h12M5.5 1.75v2.5M10.5 1.75v2.5" />
    </>,
  ),
  circleDot: svg(
    <>
      <circle cx="8" cy="8" r="5.5" />
      <circle cx="8" cy="8" r="1.75" fill="currentColor" />
    </>,
  ),
  tags: svg(
    <>
      <path d="M2 2.5v4.6c0 .4.2.8.4 1.1l5.3 5.3a1.5 1.5 0 0 0 2.1 0l3.3-3.3a1.5 1.5 0 0 0 0-2.1L7.8 2.8c-.3-.2-.7-.3-1.1-.3H2Z" />
      <circle cx="5" cy="5.5" r=".75" fill="currentColor" />
    </>,
  ),
  toggle: svg(
    <>
      <rect x="1.75" y="4.25" width="12.5" height="7.5" rx="3.75" />
      <circle cx="10.5" cy="8" r="1.75" fill="currentColor" />
    </>,
  ),
  layers: svg(<path d="M8 2 2 5l6 3 6-3-6-3ZM2 8l6 3 6-3M2 11l6 3 6-3" />),
  keyboard: svg(
    <>
      <rect x="1.5" y="3.5" width="13" height="9" rx="2" />
      <path d="M4.5 6.5h.01M7 6.5h.01M9.5 6.5h.01M12 6.5h.01M5 9.5h6" />
    </>,
  ),
  clock: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M8 5v3l2 1.5" />
    </>,
  ),
  enter: svg(<path d="M13 3.5v4a2 2 0 0 1-2 2H3M6 6.5l-3 3 3 3" />),
  back: svg(<path d="M6.5 4 2.5 8l4 4M3 8h10.5" />),
  user: svg(
    <>
      <circle cx="8" cy="5.5" r="2.75" />
      <path d="M2.75 13.5c.6-2.3 2.7-3.75 5.25-3.75s4.65 1.45 5.25 3.75" />
    </>,
  ),
  building: svg(<path d="M2.5 13.5h11M3.5 13.5V3.25c0-.4.3-.75.75-.75h4.5c.4 0 .75.35.75.75V13.5M9.5 6.5h2.25c.4 0 .75.35.75.75v6.25M5.5 5h1.5M5.5 7.5h1.5M5.5 10h1.5" />),
  mail: svg(
    <>
      <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="2" />
      <path d="m2.5 4.5 5.5 4 5.5-4" />
    </>,
  ),
  phone: svg(<path d="M3.5 2.5h2l1 3-1.5 1a7 7 0 0 0 4.5 4.5l1-1.5 3 1v2a1 1 0 0 1-1 1A10.5 10.5 0 0 1 2.5 3.5a1 1 0 0 1 1-1Z" />),
  pin: svg(
    <>
      <path d="M8 14s4.5-4 4.5-7.75a4.5 4.5 0 0 0-9 0C3.5 10 8 14 8 14Z" />
      <circle cx="8" cy="6.25" r="1.5" />
    </>,
  ),
  coin: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="M9.75 6.25c-.3-.6-1-1-1.75-1-1 0-1.75.6-1.75 1.4 0 1.85 3.5.95 3.5 2.85 0 .8-.8 1.4-1.75 1.4-.85 0-1.5-.4-1.8-1M8 4v1.25M8 10.9v1.1" />
    </>,
  ),
  download: svg(<path d="M8 2.5v8M5 7.5l3 3 3-3M2.5 10v1.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10" />),
  trash: svg(<path d="M2.75 4h10.5M6.25 4V2.75h3.5V4M4 4l.6 8.4a1.25 1.25 0 0 0 1.25 1.1h4.3a1.25 1.25 0 0 0 1.25-1.1L12 4" />),
  edit: svg(<path d="M10.5 2.75 13.25 5.5 5.5 13.25H2.75V10.5L10.5 2.75Z" />),
  check: svg(<path d="m3 8.5 3.25 3.25L13 5" />),
  sparkle: svg(<path d="M8 2v3M8 11v3M2 8h3M11 8h3M4 4l1.75 1.75M10.25 10.25 12 12M12 4l-1.75 1.75M5.75 10.25 4 12" />),
  command: svg(<path d="M5.5 5.5h5v5h-5zM5.5 5.5V4a1.5 1.5 0 1 0-1.5 1.5h1.5ZM10.5 5.5V4A1.5 1.5 0 1 1 12 5.5h-1.5ZM5.5 10.5V12A1.5 1.5 0 1 1 4 10.5h1.5ZM10.5 10.5V12a1.5 1.5 0 1 0 1.5-1.5h-1.5Z" />),
};

/** The rosette that marks a confirmed state (Dahomey never uses a bare check mark). */
export function Rosette({ className }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={cn("size-4", className)}>
      <path
        fill="currentColor"
        d="M8 .9 9.6 2.2l2-.3.8 1.9 1.9.8-.3 2L15.1 8l-1.3 1.6.3 2-1.9.8-.8 1.9-2-.3L8 15.1l-1.6-1.3-2 .3-.8-1.9-1.9-.8.3-2L.9 8l1.3-1.6-.3-2 1.9-.8.8-1.9 2 .3L8 .9Z"
      />
      <path d="m5.4 8.2 1.8 1.8 3.5-3.7" fill="none" stroke="var(--primary-foreground, #fff)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The icon of a field type, for field pickers. */
export function FieldTypeIcon({ type, className }: { type: string; className?: string }) {
  const I =
    type === "number"
      ? Icon.hash
      : type === "date"
        ? Icon.calendar
        : type === "select"
          ? Icon.circleDot
          : type === "multi"
            ? Icon.tags
            : type === "boolean"
              ? Icon.toggle
              : type === "email"
                ? Icon.mail
                : Icon.text;
  return <I className={cn("text-muted-foreground", className)} />;
}

/** A coloured dot for an option. */
export function Dot({ color, className }: { color?: string; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: color ?? "var(--muted-foreground)" }} />;
}

/** Splits `text` around the parts matching `query` (accents ignored) and marks them. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  // Folding can change lengths; map folded indexes back through a per-character table.
  const map: number[] = [];
  let folded = "";
  for (let i = 0; i < text.length; i++) {
    const f = fold(text[i]);
    for (let k = 0; k < f.length; k++) map.push(i);
    folded += f;
  }
  const needle = fold(q);
  const at = folded.indexOf(needle);
  if (at < 0) return <>{text}</>;
  const start = map[at];
  const end = (map[at + needle.length - 1] ?? text.length - 1) + 1;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-[2px] bg-[color-mix(in_oklab,var(--primary)_24%,transparent)] text-current">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

/* ----------------------------------------------------------------- select */

/** A compact select on Base UI: 32 px, tinted, the chosen option ticked. */
export function MiniSelect({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; icon?: React.ReactNode }[];
  label: string;
  className?: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <Select.Root items={options} value={value} onValueChange={(v) => v !== null && onChange(v as string)}>
      <Select.Trigger aria-label={current ? `${label} : ${current.label}` : label} className={cn(FIELD, "flex cursor-pointer items-center gap-1.5 text-left data-popup-open:bg-input", className)}>
        {current?.icon}
        <Select.Value className="min-w-0 flex-1 truncate" />
        <Select.Icon className="flex text-muted-foreground">
          <Icon.chevronDown className="size-3.5" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner side="bottom" align="start" sideOffset={4} alignItemWithTrigger={false} className="z-50">
          <Select.Popup className={cn(POPUP, "max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) overflow-y-auto p-1")}>
            <Select.List>
              {options.map((o) => (
                <Select.Item key={o.value} value={o.value} className={cn(OPTION, "pr-7")}>
                  {o.icon}
                  <Select.ItemText className="flex-1 truncate">{o.label}</Select.ItemText>
                  <Select.ItemIndicator className="absolute right-2 flex text-primary">
                    <Icon.check className="size-3.5" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
