"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight, ArrowUpRight, FOCUS, Mark } from "@/components/dahomey/refined/refined-ui";

export type MegaMenuCard = { title: string; description: string; href: string; icon?: React.ReactNode; meta?: string };
export type MegaMenuLink = { label: string; href: string; icon?: React.ReactNode; badge?: string; current?: boolean };
export type MegaMenuGroup = { title: string; links: MegaMenuLink[]; columns?: 1 | 2 };

const CLOSE_DELAY = 140;

/**
 * A mega menu: a trigger that opens a wide panel with featured cards on the left (an icon tile,
 * a title, a line, a numbered index) and groups of links beside them, then a footer line. Hover
 * with a fine pointer (with a short grace delay so the pointer can cross the gap), click
 * everywhere; Escape and a click outside close it and focus returns to the trigger. Arrow Down
 * on the trigger opens it on the first link; arrows move through the links.
 */
export function MegaMenu({
  label,
  cards,
  groups,
  footer,
  active = false,
  defaultOpen = false,
  align = "center",
  anchor = "parent",
  onNavigate,
  className,
}: {
  label: string;
  /** Featured destinations, two to four. */
  cards: MegaMenuCard[];
  /** Columns of links beside the cards. */
  groups: MegaMenuGroup[];
  /** A line under the panel, with its link (« Tout voir »…). */
  footer?: { text: string; link?: { label: string; href: string } };
  /** The trigger shows as current (the visitor is in this part of the site). */
  active?: boolean;
  defaultOpen?: boolean;
  /** With anchor "trigger": where the panel sits under the trigger. */
  align?: "start" | "center" | "end";
  /**
   * "parent" (default): the panel spans the nearest positioned ancestor, usually the header
   * (give it `relative`). "trigger": the panel hangs under the trigger, up to 880 px wide.
   */
  anchor?: "parent" | "trigger";
  /** Called after a pick (close a drawer, track…). */
  onNavigate?: (href: string) => void;
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const zone = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const timer = React.useRef<number | undefined>(undefined);
  const focusFirst = React.useRef(false);
  const id = React.useId();
  const reduced = useReducedMotion();

  const links = () => Array.from(panel.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (zone.current && e.target instanceof Node && zone.current.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  React.useEffect(() => () => window.clearTimeout(timer.current), []);

  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !fine()) return;
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !fine()) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  const pick = (href: string) => {
    setOpen(false);
    onNavigate?.(href);
  };

  const onPanelKey = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const all = links();
    const at = all.indexOf(document.activeElement as HTMLAnchorElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : e.key === "ArrowDown" ? Math.min(all.length - 1, at + 1) : Math.max(0, at - 1);
    e.preventDefault();
    all[next]?.focus();
  };

  return (
    <div ref={zone} className={cn(anchor === "trigger" && "relative", className)} onPointerEnter={hoverOpen} onPointerLeave={hoverClose}>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown") return;
          e.preventDefault();
          focusFirst.current = true;
          if (open) links()[0]?.focus();
          else setOpen(true);
        }}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[14px] text-muted-foreground transition-colors duration-200 hover:text-foreground motion-reduce:transition-none",
          FOCUS,
          (open || active) && "text-foreground",
        )}
      >
        {active ? <Mark size={5} /> : null}
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true" className={cn("size-3 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-180")}>
          <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <AnimatePresence
        onExitComplete={() => {
          focusFirst.current = false;
        }}
      >
        {open ? (
          <motion.div
            id={id}
            ref={panel}
            onKeyDown={onPanelKey}
            onAnimationStart={() => {
              if (!focusFirst.current) return;
              focusFirst.current = false;
              requestAnimationFrame(() => links()[0]?.focus());
            }}
            onBlur={(e) => {
              if (!zone.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, transition: { duration: 0.14 } }}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className={cn(
              "absolute top-full z-50 pt-2",
              anchor === "parent" && "inset-x-0",
              anchor === "trigger" && "w-[min(880px,calc(100vw-1.5rem))]",
              anchor === "trigger" && align === "center" && "left-1/2 -translate-x-1/2",
              anchor === "trigger" && align === "start" && "left-0",
              anchor === "trigger" && align === "end" && "right-0",
            )}
          >
            <div className="@container overflow-hidden rounded-xl bg-[var(--surface-1,var(--popover))] text-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_9%,transparent)]">
              <div className="grid gap-1.5 p-1.5 @[600px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @[900px]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
                <ul className="grid content-start gap-1.5" aria-label={label}>
                  {cards.map((card, i) => (
                    <motion.li
                      key={card.href}
                      initial={reduced ? false : { opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.04 + i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                      <a
                        href={card.href}
                        onClick={() => pick(card.href)}
                        className={cn(
                          "group/card relative grid grid-cols-[40px_minmax(0,1fr)] gap-x-3.5 rounded-lg bg-[var(--surface-2,var(--accent))] p-3.5 text-foreground no-underline transition-colors duration-200 hover:bg-[var(--surface-3,var(--accent))] motion-reduce:transition-none",
                          FOCUS,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="grid size-10 place-items-center rounded-lg text-primary [&_svg]:size-5"
                          style={{ backgroundColor: "color-mix(in oklab, var(--primary) 14%, transparent)" }}
                        >
                          {card.icon ?? <Mark size={8} />}
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[14px] leading-5 font-semibold tracking-[-0.01em]">{card.title}</span>
                            <ArrowRight className="size-3 -translate-x-1 text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 group-hover/card:translate-x-0 group-hover/card:opacity-100 group-focus-visible/card:translate-x-0 group-focus-visible/card:opacity-100 motion-reduce:transition-none" />
                          </span>
                          <span className="mt-1 block text-[12.5px] leading-snug text-muted-foreground">{card.description}</span>
                          {card.meta ? <span className="mt-2 block font-mono text-[10.5px] tracking-[0.06em] text-[var(--faint,var(--muted-foreground))] uppercase">{card.meta}</span> : null}
                        </span>
                        <span aria-hidden="true" className="absolute top-3 right-3.5 font-mono text-[10px] text-[var(--faint,var(--muted-foreground))] tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ul>
                <div className="grid content-start gap-x-4 gap-y-5 px-2 py-2.5 @[600px]:px-3 @[900px]:auto-cols-fr @[900px]:grid-flow-col">
                  {groups.map((group) => (
                    <div key={group.title} className={cn("min-w-0", group.columns === 2 && "@[900px]:col-span-2")}>
                      <p className="flex items-center gap-2 px-2 pb-2 font-mono text-[10.5px] tracking-[0.08em] text-[var(--faint,var(--muted-foreground))] uppercase">
                        <Mark size={4} outline />
                        {group.title}
                      </p>
                      <ul className={cn("grid gap-px", group.columns === 2 && "grid-cols-2")}>
                        {group.links.map((link) => (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              aria-current={link.current ? "page" : undefined}
                              onClick={() => pick(link.href)}
                              className={cn(
                                "group/link flex h-9 items-center gap-2.5 rounded-md px-2 text-[13.5px] text-muted-foreground no-underline transition-colors duration-150 hover:bg-[var(--surface-2,var(--accent))] hover:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none",
                                FOCUS,
                              )}
                            >
                              {link.icon ? (
                                <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center transition-colors group-hover/link:text-primary [&_svg]:size-4">
                                  {link.icon}
                                </span>
                              ) : null}
                              <span className="truncate">{link.label}</span>
                              {link.badge ? (
                                <span className="rounded-[4px] px-1.5 font-mono text-[9.5px] leading-4 tracking-[0.06em] uppercase" style={{ color: "color-mix(in oklab, var(--primary), var(--foreground) 40%)", backgroundColor: "color-mix(in oklab, var(--primary) 12%, transparent)" }}>
                                  {link.badge}
                                </span>
                              ) : null}
                              {link.current ? <Mark size={5} className="ml-auto" /> : null}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              {footer ? (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-5 py-3 text-[12.5px]">
                  <span className="text-muted-foreground">{footer.text}</span>
                  {footer.link ? (
                    <a
                      href={footer.link.href}
                      onClick={() => pick(footer.link!.href)}
                      className={cn("group/f inline-flex items-center gap-1.5 rounded-sm font-medium text-foreground no-underline", FOCUS)}
                    >
                      {footer.link.label}
                      <ArrowUpRight className="size-3 text-primary transition-transform duration-200 group-hover/f:translate-x-0.5 group-hover/f:-translate-y-0.5 motion-reduce:transition-none" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
