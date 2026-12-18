"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { hashBits } from "@/components/dahomey/refined/refined-screens-core";
import { FOCUS, Initials, Mark, useOnScreen, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type BadgePerson = {
  name: string;
  role: string;
  /** The team, the company or the space it belongs to. */
  org?: string;
  /** The badge number, in mono: « AG-0427 ». */
  id: string;
  /** A photo or an avatar; initials otherwise. */
  photo?: string;
  /** Valid until, already written: « 12/2027 ». */
  validUntil?: string;
  /** Up to three short facts in the badge's lower half. */
  facts?: { label: string; value: string }[];
};

const STRAP = 56;
const SPRING = { type: "spring", stiffness: 150, damping: 6.5 } as const;

/**
 * An ID badge on its strap. It hangs from the top of the strap and swings: take it with the
 * pointer and throw it, or nudge it with the arrow keys when it has focus; it settles with a
 * damped swing. With `drop`, it falls in from above the first time it comes into view. Under
 * prefers-reduced-motion it fades in and does not swing. The badge's code bars are drawn from its
 * number, so each badge has its own.
 */
export function IdBadge({
  person,
  drop = false,
  strap = true,
  label,
  className,
  children,
}: {
  person: BadgePerson;
  /** Falls in from above when it first comes into view. */
  drop?: boolean;
  /** Draws the strap above the card. */
  strap?: boolean;
  /** The badge's accessible name; « Badge de {name} » by default. */
  label?: string;
  className?: string;
  /** Extra content under the card's facts: a link to the profile, an action. */
  children?: React.ReactNode;
}) {
  const reduced = useReducedMotionPref();
  const root = React.useRef<HTMLDivElement>(null);
  const seen = useOnScreen(root, 0.3);
  const rotate = useMotionValue(0);
  const y = useMotionValue(drop && !reduced ? -420 : 0);
  const opacity = useMotionValue(drop ? 0 : 1);
  const dragging = React.useRef<{ pivotX: number; pivotY: number } | null>(null);
  const dropped = React.useRef(!drop);

  React.useEffect(() => {
    if (dropped.current || !seen) return;
    dropped.current = true;
    if (reduced) {
      y.set(0);
      animate(opacity, 1, { duration: 0.3 });
      return;
    }
    opacity.set(1);
    animate(y, 0, { type: "spring", stiffness: 120, damping: 11, mass: 1 });
    rotate.set(-9);
    animate(rotate, 0, { ...SPRING, delay: 0.15 });
  }, [seen, reduced, y, opacity, rotate]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (reduced || e.button !== 0) return;
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = { pivotX: box.left + box.width / 2, pivotY: box.top };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragging.current;
    if (!d) return;
    const angle = (Math.atan2(d.pivotX - e.clientX, e.clientY - d.pivotY) * 180) / Math.PI;
    rotate.set(Math.max(-38, Math.min(38, angle)));
  };
  const release = () => {
    if (!dragging.current) return;
    dragging.current = null;
    animate(rotate, 0, { ...SPRING, velocity: rotate.getVelocity() });
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (reduced || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    animate(rotate, 0, { ...SPRING, velocity: e.key === "ArrowLeft" ? -160 : 160 });
  };

  const bars = hashBits(person.id, 38);

  return (
    <div ref={root} className={cn("relative w-[min(100%,272px)] select-none", className)}>
      <motion.div
        style={{ rotate, y, opacity, transformOrigin: "50% 0%" }}
        className="touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {strap ? (
          <div aria-hidden="true" className="relative mx-auto h-[56px] w-9" style={{ height: STRAP }}>
            <span className="absolute inset-x-[11px] top-0 bottom-3 bg-primary" />
            <span className="absolute inset-x-[13px] top-0 bottom-3 border-x border-dashed border-[color-mix(in_srgb,var(--primary-foreground)_35%,transparent)]" />
            <span className="absolute bottom-0 left-1/2 h-4 w-7 -translate-x-1/2 rounded-[4px] bg-[var(--surface-3,var(--muted))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)]" />
          </div>
        ) : null}
        <div
          role="group"
          tabIndex={0}
          aria-label={label ?? `Badge de ${person.name}`}
          onKeyDown={onKeyDown}
          className={cn(
            "relative grid cursor-grab gap-4 rounded-xl bg-[var(--surface-1,var(--card))] p-4 pt-3 text-foreground shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.45)] active:cursor-grabbing",
            FOCUS,
          )}
        >
          <div className="flex items-center justify-between">
            <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-[var(--surface-3,var(--muted))] shadow-[inset_0_1px_1px_rgb(0_0_0/0.25)]" />
            <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
              <Mark size={5} />
              {person.org ?? "Badge"}
            </span>
          </div>
          <div className="flex items-center gap-3.5">
            {person.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={person.photo} alt="" draggable={false} className="size-16 shrink-0 rounded-lg bg-[var(--surface-2,var(--muted))] object-cover" />
            ) : (
              <Initials name={person.name} size={64} className="rounded-lg" />
            )}
            <div className="min-w-0">
              <p className="truncate text-[17px] leading-tight font-semibold tracking-[-0.02em]">{person.name}</p>
              <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{person.role}</p>
              <p className="mt-1.5 font-mono text-[11px] text-primary tabular-nums">{person.id}</p>
            </div>
          </div>
          {person.facts?.length ? (
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]">
              {person.facts.slice(0, 3).map((f) => (
                <div key={f.label} className="grid gap-0.5 bg-[var(--surface-1,var(--card))] px-2 py-1.5">
                  <dt className="truncate font-mono text-[9.5px] tracking-[0.06em] text-muted-foreground uppercase">{f.label}</dt>
                  <dd className="truncate text-[13px] font-semibold tabular-nums">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
          <div className="flex items-end justify-between gap-3">
            <svg aria-hidden="true" viewBox="0 0 76 22" className="h-[22px] w-[110px] text-foreground" preserveAspectRatio="none">
              {bars.map((on, i) => (on ? <rect key={i} x={i * 2} y={0} width={i % 3 === 0 ? 1.6 : 1} height={22} fill="currentColor" /> : null))}
            </svg>
            {person.validUntil ? <span className="font-mono text-[10px] text-muted-foreground tabular-nums">→ {person.validUntil}</span> : null}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * An avatar or a name in a top bar that drops its owner's badge under it: on hover with a mouse,
 * on keyboard focus, or on a tap. Moving from the trigger to the badge keeps it (a short grace
 * covers the way); leaving both, Escape or a click outside sends it back up, focus on the
 * trigger. The trigger is a button with aria-expanded.
 */
export function IdBadgeDrop({
  person,
  children,
  align = "start",
  grace = 280,
  triggerLabel,
  className,
  badgeChildren,
}: {
  person: BadgePerson;
  /** What the trigger shows: an avatar, a name. */
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  /** Time to travel from the trigger to the badge before it goes, in ms. */
  grace?: number;
  /** The trigger's name; « Voir le badge de {name} » by default. */
  triggerLabel?: string;
  className?: string;
  /** Extra content inside the badge. */
  badgeChildren?: React.ReactNode;
}) {
  const reduced = useReducedMotionPref();
  const [open, setOpen] = React.useState(false);
  const leave = React.useRef<number | null>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const panelId = React.useId();

  // When the badge opened a moment ago (by focus or hover), the click that follows keeps it.
  const openedAt = React.useRef(0);
  const stay = () => {
    if (leave.current) window.clearTimeout(leave.current);
    leave.current = null;
    setOpen((o) => {
      if (!o) openedAt.current = Date.now();
      return true;
    });
  };
  const go = () => {
    if (leave.current) window.clearTimeout(leave.current);
    leave.current = window.setTimeout(() => setOpen(false), grace);
  };
  React.useEffect(() => () => void (leave.current && window.clearTimeout(leave.current)), []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className={cn("relative inline-flex", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && stay()}
      onPointerLeave={(e) => e.pointerType === "mouse" && go()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && go()}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerLabel ?? `Voir le badge de ${person.name}`}
        onFocus={stay}
        onClick={() => (open && Date.now() - openedAt.current > 400 ? setOpen(false) : stay())}
        className={cn("rounded-full", FOCUS)}
      >
        {children}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            key="badge"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -150, rotate: -7 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -90, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            transition={reduced ? { duration: 0.2 } : { y: { type: "spring", stiffness: 210, damping: 13 }, rotate: { type: "spring", stiffness: 140, damping: 5 }, opacity: { duration: 0.12 } }}
            style={{ transformOrigin: "50% 0%" }}
            className={cn("absolute top-full z-30 w-[272px] pt-1", align === "end" ? "right-0" : align === "center" ? "left-1/2 -ml-[136px]" : "left-0")}
          >
            <IdBadge person={person}>{badgeChildren}</IdBadge>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
