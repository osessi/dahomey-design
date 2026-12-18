/*
 * Shared pieces of the Dahomey work family: the controllable-state hook, the class names of
 * buttons, fields and popups, the rosette, the avatar, a pick-one menu and the icons. Icons are
 * drawn on a 16 px grid, 1.5 px strokes, round caps.
 */
"use client";

import { Menu } from "@base-ui/react/menu";
import * as React from "react";
import { cn } from "@/lib/utils";
import { initials } from "@/components/dahomey/work/work-core";

/* ---------------------------------------------------------------- state */

/** A value that is controlled when `value` is given and kept inside otherwise. `onChange` fires either way. */
export function useControllableState<T>(value: T | undefined, defaultValue: T | (() => T), onChange?: (value: T) => void) {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const latest = React.useRef(current);
  // The value the next functional update starts from: the rendered one, or a newer one set since.
  React.useLayoutEffect(() => {
    latest.current = current;
  });
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
      if (Object.is(resolved, latest.current)) return;
      latest.current = resolved;
      if (!controlled) setInner(resolved);
      onChange?.(resolved);
    },
    [controlled, onChange],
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
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

const noop = () => () => {};
/** Whether the visitor asked for less motion; false on the server. */
export function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      m?.addEventListener?.("change", cb);
      return () => m?.removeEventListener?.("change", cb);
    },
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    () => false,
  );
}
export const useMounted = () => React.useSyncExternalStore(noop, () => true, () => false);

/* -------------------------------------------------------------- classes */

export const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

const BUTTON_BASE =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none [&_svg]:shrink-0";

export const PRIMARY = cn(BUTTON_BASE, FOCUS, "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]");
export const SECONDARY = cn(BUTTON_BASE, FOCUS, "bg-surface-2 text-foreground hover:bg-surface-3");
export const GHOST = cn(BUTTON_BASE, FOCUS, "px-2 text-muted-foreground hover:bg-surface-2 hover:text-foreground");
export const ICON_BUTTON = cn(
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-surface-2 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  FOCUS,
);

/** The field surface of Dahomey inputs: a translucent tone, no border, crisp focus ring. */
export const FIELD =
  "h-9 w-full min-w-0 rounded-md bg-input/60 px-3 text-[13px] text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-input focus-visible:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

/** A field that looks like text until it is hovered or focused: for documents edited in place. */
export const INLINE_FIELD =
  "w-full min-w-0 rounded-[6px] bg-transparent px-1.5 py-1 text-foreground outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground/80 hover:bg-surface-2/70 focus-visible:bg-surface-2 focus-visible:inset-ring-1 focus-visible:inset-ring-ring aria-invalid:inset-ring-1 aria-invalid:inset-ring-destructive motion-reduce:transition-none";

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
/** Text in a colour, mixed with the foreground so it keeps its contrast on every surface. */
export const ink = (color: string, mix = 30) => `color-mix(in oklab, ${color}, var(--foreground) ${mix}%)`;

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

/** The Dahomey confirmation mark: an eight-lobe rosette in --primary, its check drawn in. */
export function Rosette({ size = 16, animate = false, className, color = "var(--primary)" }: { size?: number; animate?: boolean; className?: string; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0 overflow-visible", animate && "dh-work-rosette", className)}>
      {animate && (
        <style>{`.dh-work-rosette{animation:dh-work-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-work-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-work-chk .35s ease-out .25s forwards}@keyframes dh-work-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-work-chk{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.dh-work-rosette,.dh-work-rosette path+path{animation:none;stroke-dashoffset:0}}`}</style>
      )}
      <path d={ROSETTE_PATH} fill={color} style={{ transformOrigin: "12px 12px" }} />
      <path d="M7.7 12.4l2.9 2.9 5.7-6.1" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A round avatar: the picture, or initials on a tint picked from the name. */
export function Avatar({ name, src, size = 22, className }: { name: string; src?: string; size?: number; className?: string }) {
  const tints = ["var(--primary)", "var(--brand-2)", "var(--brand-3)"];
  const hash = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      aria-hidden="true"
      data-initials={src ? undefined : initials(name)}
      // The initials are drawn by CSS: decorative, they never compete with a control's accessible name.
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold select-none before:content-[attr(data-initials)]", src && "before:hidden", className)}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.4)), ...tone(tints[hash % tints.length]) }}
    >
      {/* A plain img: the item installs into any React project, not only Next. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : null}
    </span>
  );
}

/* ----------------------------------------------------------------- menu */

export type PickOption = { value: string; label: string; icon?: React.ReactNode; hint?: string };

/**
 * A pick-one menu on Base UI Menu: arrows, Enter, Escape, typeahead; the chosen option carries
 * the rosette. The trigger is whatever `children` renders; `label` names it for assistive tech.
 */
export function PickMenu({
  value,
  options,
  onValueChange,
  label,
  children,
  triggerClassName,
  align = "start",
  title,
  disabled,
}: {
  value: string;
  options: PickOption[];
  onValueChange: (value: string) => void;
  label: string;
  children: React.ReactNode;
  triggerClassName?: string;
  align?: "start" | "end" | "center";
  title?: string;
  disabled?: boolean;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={label} disabled={disabled} className={cn(FOCUS, "cursor-pointer data-popup-open:bg-surface-2", triggerClassName)}>
        {children}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align={align} sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className={cn(POPUP, "max-h-[min(360px,var(--available-height))] min-w-48 overflow-y-auto p-1.5")}>
            {title && <div className={cn(LABEL, "px-2 pt-1 pb-1.5")}>{title}</div>}
            <Menu.RadioGroup value={value} onValueChange={(v) => onValueChange(String(v))}>
              {options.map((o) => (
                <Menu.RadioItem
                  key={o.value}
                  value={o.value}
                  closeOnClick
                  className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] outline-none select-none data-highlighted:bg-surface-2"
                >
                  {o.icon && <span className="grid size-4 place-items-center">{o.icon}</span>}
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="font-mono text-[11px] text-muted-foreground">{o.hint}</span>}
                  <Menu.RadioItemIndicator keepMounted={false}>
                    <Rosette size={14} />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** A small segmented control: one choice among a few, as radio buttons with arrows to move. */
export function Segmented<V extends string>({ value, options, onValueChange, label, className }: { value: V; options: { value: V; label: string }[]; onValueChange: (v: V) => void; label: string; className?: string }) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex h-8 shrink-0 items-center gap-0.5 rounded-md bg-surface-2 p-0.5", className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.value)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + options.length) % options.length;
              onValueChange(options[next].value);
              refs.current[next]?.focus();
            }}
            className={cn(
              FOCUS,
              "h-7 cursor-pointer rounded-[5px] px-2.5 text-[12px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground motion-reduce:transition-none",
              on && "bg-surface-1 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- icons */

type IconProps = { className?: string };
const svg = (path: React.ReactNode) =>
  function WorkIcon({ className }: IconProps) {
    return (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", className)}>
        {path}
      </svg>
    );
  };

export const Icon = {
  plus: svg(<path d="M8 3v10M3 8h10" />),
  close: svg(<path d="m4 4 8 8M12 4l-8 8" />),
  chevronDown: svg(<path d="m4 6 4 4 4-4" />),
  chevronRight: svg(<path d="m6 4 4 4-4 4" />),
  chevronLeft: svg(<path d="m10 4-4 4 4 4" />),
  sortAsc: svg(<path d="M8 13V3M4.5 6.5 8 3l3.5 3.5" />),
  sortDesc: svg(<path d="M8 3v10M4.5 9.5 8 13l3.5-3.5" />),
  sort: svg(<path d="m5 6 3-3 3 3M5 10l3 3 3-3" />),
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
  search: svg(
    <>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3 3" />
    </>,
  ),
  more: svg(
    <>
      <circle cx="3.5" cy="8" r=".75" fill="currentColor" />
      <circle cx="8" cy="8" r=".75" fill="currentColor" />
      <circle cx="12.5" cy="8" r=".75" fill="currentColor" />
    </>,
  ),
  trash: svg(<path d="M2.75 4h10.5M6.25 4V2.75h3.5V4M4 4l.6 8.4a1.25 1.25 0 0 0 1.25 1.1h4.3a1.25 1.25 0 0 0 1.25-1.1L12 4" />),
  download: svg(<path d="M8 2.5v8M5 7.5l3 3 3-3M2.5 10v1.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10" />),
  calendar: svg(
    <>
      <rect x="2" y="3" width="12" height="10.5" rx="2" />
      <path d="M2 6.5h12M5.5 1.75v2.5M10.5 1.75v2.5" />
    </>,
  ),
  settings: svg(
    <>
      <circle cx="8" cy="8" r="2" />
      <path d="M8 1.75v1.5M8 12.75v1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M1.75 8h1.5M12.75 8h1.5M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05" />
    </>,
  ),
  tag: svg(
    <>
      <path d="M2.5 2.5h5l6 6-5 5-6-6v-5Z" />
      <circle cx="5.5" cy="5.5" r=".75" fill="currentColor" />
    </>,
  ),
  arrowIn: svg(<path d="M12 4 4 12M4 6.5V12h5.5" />),
  arrowOut: svg(<path d="m4 12 8-8M6.5 4H12v5.5" />),
  paperclip: svg(<path d="m13 7.5-5.2 5.2a3 3 0 0 1-4.3-4.3l5.6-5.6a2 2 0 0 1 2.9 2.9l-5.6 5.5a1 1 0 0 1-1.4-1.4L10 4.8" />),
  user: svg(
    <>
      <circle cx="8" cy="5.5" r="2.5" />
      <path d="M3 13.5c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" />
    </>,
  ),
  lock: svg(
    <>
      <rect x="3" y="7" width="10" height="7" rx="1.75" />
      <path d="M5.25 7V5a2.75 2.75 0 0 1 5.5 0v2" />
    </>,
  ),
  card: svg(
    <>
      <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.75" />
      <path d="M1.75 6.5h12.5M4.5 10h2" />
    </>,
  ),
  file: svg(<path d="M9 1.75H4.5a1.25 1.25 0 0 0-1.25 1.25v10a1.25 1.25 0 0 0 1.25 1.25h7a1.25 1.25 0 0 0 1.25-1.25V5.5L9 1.75ZM9 1.75V5.5h3.75M5.75 8.75h4.5M5.75 11.25h3" />),
  collapse: svg(<path d="M6 3 3 6M3 3v3h3M10 13l3-3M13 13v-3h-3" />),
  expand: svg(<path d="M3 6V3h3M3 3l3.5 3.5M13 10v3h-3M13 13l-3.5-3.5" />),
  warning: svg(<path d="M8 6v3M8 11.25h.01M6.9 2.6 1.9 11.4a1.25 1.25 0 0 0 1.1 1.85h10a1.25 1.25 0 0 0 1.1-1.85L9.1 2.6a1.25 1.25 0 0 0-2.2 0Z" />),
  ban: svg(
    <>
      <circle cx="8" cy="8" r="5.75" />
      <path d="m4 4 8 8" />
    </>,
  ),
  arrowRight: svg(<path d="M3 8h10M9 4l4 4-4 4" />),
  spinner: svg(<path d="M8 2a6 6 0 1 0 6 6" className="origin-center animate-spin motion-reduce:animate-none" />),
};

export type WorkIconName = keyof typeof Icon;

/* ------------------------------------------------------ issue properties */

export type StatusKind = "backlog" | "todo" | "progress" | "review" | "done" | "cancelled";

/** The mark of a status kind: dashed ring, ring, ring filling up, rosette when done, struck ring when cancelled. */
export function StatusIcon({ kind, color, className }: { kind: StatusKind; color?: string; className?: string }) {
  const c = color ?? (kind === "progress" || kind === "review" ? "var(--brand-2)" : kind === "done" ? "var(--primary)" : "var(--muted-foreground)");
  if (kind === "done") return <Rosette size={14} color={c} className={className} />;
  const fill = kind === "progress" ? 0.5 : kind === "review" ? 0.75 : 0;
  const r = 3.2;
  const arc = (f: number) => {
    const a = f * 2 * Math.PI - Math.PI / 2;
    return `M7 7 L7 ${7 - r} A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${7 + r * Math.cos(a)} ${7 + r * Math.sin(a)} Z`;
  };
  return (
    <svg viewBox="0 0 14 14" width={14} height={14} aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="7" cy="7" r="5.6" fill="none" stroke={c} strokeWidth="1.5" strokeDasharray={kind === "backlog" ? "2 2.1" : undefined} />
      {fill > 0 && <path d={arc(fill)} fill={c} />}
      {kind === "cancelled" && <path d="m4.6 4.6 4.8 4.8" stroke={c} strokeWidth="1.5" strokeLinecap="round" />}
    </svg>
  );
}

/** The mark of a priority: three bars filled to the level, a struck square for urgent, a dash for none. */
export function PriorityIcon({ priority, className }: { priority: "urgent" | "high" | "medium" | "low" | "none"; className?: string }) {
  if (priority === "urgent")
    return (
      <svg viewBox="0 0 14 14" width={14} height={14} aria-hidden="true" className={cn("shrink-0", className)}>
        <rect x="1.5" y="1.5" width="11" height="11" rx="3" fill="color-mix(in oklab, var(--destructive), var(--foreground) 20%)" />
        <path d="M7 4.2v3.4M7 9.6v.2" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  if (priority === "none")
    return (
      <svg viewBox="0 0 14 14" width={14} height={14} aria-hidden="true" className={cn("shrink-0 text-muted-foreground", className)}>
        <path d="M3 7h1.6M6.2 7h1.6M9.4 7H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  const level = priority === "high" ? 3 : priority === "medium" ? 2 : 1;
  return (
    <svg viewBox="0 0 14 14" width={14} height={14} aria-hidden="true" className={cn("shrink-0", className)}>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={2 + i * 3.6} y={9 - i * 2.6} width="2.4" height={3.4 + i * 2.6} rx=".8" fill={i < level ? "var(--foreground)" : "color-mix(in oklab, var(--muted-foreground) 35%, transparent)"} />
      ))}
    </svg>
  );
}
