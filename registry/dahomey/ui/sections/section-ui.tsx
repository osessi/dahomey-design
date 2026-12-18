import { type ReactNode, type SVGProps, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/*
 * Shared pieces of the marketing sections: a small icon set (no icon package needed), the
 * confirmation rosette, the mono eyebrow with its diamond, and the field and button classes.
 */

type IconProps = { className?: string };

function svg(children: ReactNode, extra?: SVGProps<SVGSVGElement>) {
  return function Icon({ className }: IconProps) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("size-4 shrink-0", className)}
        {...extra}
      >
        {children}
      </svg>
    );
  };
}

export const SectionIcon = {
  arrow: svg(<path d="M3 8h10M9 4l4 4-4 4" />),
  close: svg(<path d="M4 4l8 8M12 4l-8 8" />),
  globe: svg(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M2 8h12M8 2c1.8 1.7 2.6 3.7 2.6 6S9.8 12.3 8 14C6.2 12.3 5.4 10.3 5.4 8S6.2 3.7 8 2Z" />
    </>,
  ),
  mic: svg(
    <>
      <rect x="6" y="2" width="4" height="7.5" rx="2" />
      <path d="M3.5 8a4.5 4.5 0 0 0 9 0M8 12.5V14" />
    </>,
  ),
  stop: svg(<rect x="4.5" y="4.5" width="7" height="7" rx="1.5" fill="currentColor" stroke="none" />),
  wave: svg(<path d="M2 8h1.5M5 5v6M8 3v10M11 5.5v5M14 8h-1.5" />),
  pencil: svg(<path d="M10.5 2.5l3 3L6 13H3v-3l7.5-7.5ZM9 4l3 3" />),
  retry: svg(<path d="M3 8a5 5 0 1 0 1.5-3.6M3 2.5v2.5h2.5" />),
  warning: svg(<path d="M8 2.5 14 13H2L8 2.5ZM8 6.5v3M8 11.2v.1" />),
  play: svg(<path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor" stroke="none" />),
  pause: svg(<path d="M5 3v10M11 3v10" strokeWidth={2.2} />),
  soundOn: svg(<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5V6ZM11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.5a6.3 6.3 0 0 1 0 9" />),
  soundOff: svg(<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5V6ZM11 6l3.5 4M14.5 6 11 10" />),
  expand: svg(<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />),
  send: svg(<path d="M2.5 8 13.5 2.5 11 13.5 7.5 9 2.5 8ZM7.5 9l6-6.5" />),
  calendar: svg(
    <>
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
    </>,
  ),
  question: svg(
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M6.3 6.3a1.8 1.8 0 1 1 2.5 1.6c-.5.3-.8.7-.8 1.3M8 11.3v.1" />
    </>,
  ),
  handshake: svg(<path d="M1.5 6.5 4 4l2.5 1 2-1.5L14.5 6.5M1.5 6.5l3 4 1.5 1.5c.6.5 1.4.5 2 0L12 8.5M12 8.5l2.5-2M6.5 9.5l1.5 1.5M8.5 8l1.5 1.5" />),
  news: svg(
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M5 6h6M5 8.5h6M5 11h3.5" />
    </>,
  ),
  dots: svg(<path d="M4 8h.01M8 8h.01M12 8h.01" strokeWidth={2.4} />),
  shield: svg(<path d="M8 1.8 13 3.6v4c0 3-2.1 5.3-5 6.6-2.9-1.3-5-3.6-5-6.6v-4l5-1.8Z" />),
};

/**
 * The Dahomey confirmation mark: an eight-lobe rosette in --primary with its check drawn in
 * (the house never uses a bare check mark). Still under prefers-reduced-motion.
 */
export function Rosette({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={cn("dh-sec-rosette shrink-0 overflow-visible", className)}>
      <style>{`.dh-sec-rosette{animation:dh-sec-ros .5s cubic-bezier(.2,1.4,.4,1) both}.dh-sec-rosette path+path{stroke-dasharray:1;stroke-dashoffset:1;animation:dh-sec-chk .35s ease-out .25s forwards}@keyframes dh-sec-ros{from{opacity:0;transform:scale(.4) rotate(-50deg)}}@keyframes dh-sec-chk{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.dh-sec-rosette,.dh-sec-rosette path+path{animation:none;stroke-dashoffset:0}}`}</style>
      <path
        fill="var(--primary)"
        d="M8 .9 9.6 2.2l2-.3.8 1.9 1.9.8-.3 2L15.1 8l-1.3 1.6.3 2-1.9.8-.8 1.9-2-.3L8 15.1l-1.6-1.3-2 .3-.8-1.9-1.9-.8.3-2L.9 8l1.3-1.6-.3-2 1.9-.8.8-1.9 2 .3L8 .9Z"
      />
      <path d="m5.4 8.2 1.8 1.8 3.5-3.7" pathLength={1} fill="none" stroke="var(--primary-foreground)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A mono, uppercase label led by the Dahomey diamond. */
export function Eyebrow({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <p id={id} className={cn("flex items-center gap-2 font-mono text-[11px] tracking-[0.1em] text-muted-foreground uppercase", className)}>
      <span aria-hidden="true" className="inline-block size-[6px] shrink-0 rotate-45 bg-primary" />
      {children}
    </p>
  );
}

/** The field surface of the house: a tinted well, no border, a crisp ring on focus. */
export const FIELD =
  "w-full min-w-0 rounded-md bg-[var(--surface-2,var(--muted))] text-[15px] text-foreground transition-[background-color,box-shadow] duration-150 outline-none placeholder:text-muted-foreground hover:bg-[var(--surface-3,var(--muted))] focus-visible:ring-2 focus-visible:ring-ring aria-invalid:ring-2 aria-invalid:ring-destructive/70 motion-reduce:transition-none";

/** Buttons: solid ink, the theme colour, and a quiet tinted one. All the same height. */
export const BUTTON = {
  base: "inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-[14px] font-medium whitespace-nowrap transition-[background-color,color,opacity,scale] duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
  ink: "bg-foreground text-background hover:bg-foreground/90",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  quiet: "bg-[var(--surface-2,var(--muted))] text-foreground hover:bg-[var(--surface-3,var(--muted))]",
};

const REDUCE = "(prefers-reduced-motion: reduce)";

/** The reduced-motion preference, live (false on the server and the first paint). */
export function useReducedMotionPref(): boolean {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia(REDUCE);
      mq.addEventListener("change", fn);
      return () => mq.removeEventListener("change", fn);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}
