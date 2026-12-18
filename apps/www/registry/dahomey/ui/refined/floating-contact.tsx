"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { openingState, type OpeningHours } from "@/components/dahomey/refined/kit-core";
import { ArrowUpRight, CornerTicks, FOCUS, Initials, useReducedMotionPref } from "@/components/dahomey/refined/refined-ui";

export type ContactChannel = {
  /** « WhatsApp », « E-mail », « Téléphone », « Prendre rendez-vous ». */
  label: string;
  /** The line under it: the number, the address, « 30 min en visio ». */
  detail?: string;
  href: string;
  icon?: React.ReactNode;
  /** Opens in a new tab (true by default for http links). */
  external?: boolean;
};

const TEXT = {
  fr: {
    open: "Nous écrire",
    close: "Fermer",
    online: "Disponible maintenant",
    offline: (day: string, at: string) => `Absent · retour ${day} à ${at}`,
    days: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    reply: "Réponse en général dans l'heure.",
  },
  en: {
    open: "Contact us",
    close: "Close",
    online: "Available now",
    offline: (day: string, at: string) => `Away · back ${day} at ${at}`,
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    reply: "We usually answer within the hour.",
  },
};

/**
 * A contact button that floats in a corner and opens a small card: who answers, whether they
 * are there now (from opening hours, in the team's time zone), then one row per channel
 * (messaging, e-mail, phone, booking). A disclosure, not a chat: every row is a plain link.
 */
export function FloatingContact({
  person,
  role,
  channels,
  hours,
  note,
  label,
  side = "right",
  position = "fixed",
  defaultOpen = false,
  now,
  locale = "fr",
  className,
}: {
  /** Who answers: « Awa Houngbo ». */
  person: string;
  role?: string;
  channels: ContactChannel[];
  hours?: OpeningHours;
  /** The line under the header; « Réponse en général dans l'heure » by default. */
  note?: string;
  /** The launcher's name; « Nous écrire » by default. */
  label?: string;
  side?: "left" | "right";
  /** Fixed to the window, or absolute inside a positioned parent (for previews). */
  position?: "fixed" | "absolute";
  defaultOpen?: boolean;
  /** The time the availability is read at; now by default. */
  now?: Date;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const [open, setOpen] = React.useState(defaultOpen);
  const reduced = useReducedMotionPref();
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [clock, setClock] = React.useState<Date | null>(now ?? null);
  React.useEffect(() => {
    if (now) return;
    const tick = () => setClock(new Date());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, [now]);
  const state = hours && clock ? openingState(hours, now ?? clock) : null;

  const close = React.useCallback((refocus: boolean) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, close]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a")?.focus());
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      close(true);
      return;
    }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    const links = [...(panel.current?.querySelectorAll<HTMLElement>("a") ?? [])];
    if (!links.length) return;
    e.preventDefault();
    const at = links.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? (at + 1) % links.length : (at - 1 + links.length) % links.length;
    links[next]?.focus();
  };

  const status = state ? (state.open ? t.online : state.next ? t.offline(t.days[state.next.day], state.next.at) : null) : null;

  return (
    <div
      ref={root}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) close(false);
      }}
      className={cn(position, "bottom-4 z-40 flex max-w-[calc(100%-2rem)] flex-col gap-3 sm:bottom-6", side === "right" ? "right-4 items-end sm:right-6" : "left-4 items-start sm:left-6", className)}
    >
      <div
        ref={panel}
        id={id}
        role="group"
        aria-label={label ?? t.open}
        hidden={!open}
        className={cn(
          "relative w-[320px] max-w-full bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]",
          !reduced && "motion-safe:animate-[fc-in_180ms_cubic-bezier(0.2,0.8,0.2,1)]",
          side === "right" ? "origin-bottom-right" : "origin-bottom-left",
        )}
      >
        <style>{"@keyframes fc-in{from{opacity:0;transform:translateY(6px) scale(.98)}}"}</style>
        <CornerTicks size={6} inset={-4} />
        <div className="flex items-center gap-3 px-4 pt-4 pb-3.5">
          <span className="relative">
            <Initials name={person} size={36} />
            {state ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-[var(--surface-1,var(--card))]",
                  state.open ? "bg-[var(--brand-3)]" : "bg-[var(--faint,var(--muted-foreground))]",
                )}
              />
            ) : null}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">{person}</p>
            {role ? <p className="truncate text-[12px] text-muted-foreground">{role}</p> : null}
          </div>
        </div>
        <div className="border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] px-4 py-2.5">
          {status ? <p className="font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">{status}</p> : null}
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{note ?? t.reply}</p>
        </div>
        <ul className="grid grid-cols-[minmax(0,1fr)] border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] p-1.5">
          {channels.map((c) => {
            const external = c.external ?? /^https?:/.test(c.href);
            return (
              <li key={c.label}>
                <a
                  href={c.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className={cn("group flex items-center gap-3 rounded-md px-2.5 py-2 transition-colors hover:bg-[var(--surface-2,var(--muted))] motion-reduce:transition-none", FOCUS)}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-md text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] [&_svg]:size-4"
                  >
                    {c.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{c.label}</span>
                    {c.detail ? <span className="block truncate font-mono text-[11px] text-muted-foreground">{c.detail}</span> : null}
                  </span>
                  <ArrowUpRight className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className={cn(
          "relative flex h-12 items-center gap-2.5 rounded-full bg-primary pr-5 pl-3.5 text-[14px] font-medium text-primary-foreground shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-px active:translate-y-0 motion-reduce:transition-none",
          FOCUS,
        )}
      >
        <span aria-hidden="true" className="relative grid size-6 place-items-center">
          <svg viewBox="0 0 24 24" className={cn("absolute size-5 transition-[opacity,transform] duration-200 motion-reduce:transition-none", open ? "scale-75 rotate-45 opacity-0" : "opacity-100")}>
            <path d="M4 5.5h16v10.5H9.5L5.5 19.5V16H4z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M8 9.5h8M8 12.5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <svg viewBox="0 0 24 24" className={cn("absolute size-5 transition-[opacity,transform] duration-200 motion-reduce:transition-none", open ? "opacity-100" : "scale-75 -rotate-45 opacity-0")}>
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        <span>{open ? t.close : (label ?? t.open)}</span>
        {state?.open && !open ? <span aria-hidden="true" className="absolute top-2 right-2 size-2 rounded-full bg-[var(--brand-3)] ring-2 ring-primary" /> : null}
      </button>
    </div>
  );
}
