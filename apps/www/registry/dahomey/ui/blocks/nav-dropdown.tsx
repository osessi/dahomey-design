"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Diamond } from "@/components/dahomey/ui/diamond";

export type NavDropdownLink = { label: string; description?: string; href: string; current?: boolean };

/**
 * A navigation dropdown: a trigger that opens a panel of links with a one-line description.
 * Opens on hover with a fine pointer and on click everywhere; closes on a click outside, on
 * Escape (focus returns to the trigger), when the pointer leaves, and after a pick. The
 * current link carries a diamond and aria-current. Disclosure pattern: button + list of links.
 */
export function NavDropdown({
  label,
  links,
  active = false,
  align = "center",
  onNavigate,
  footer,
  defaultOpen = false,
  className,
}: {
  label: string;
  links: NavDropdownLink[];
  /** The trigger shows as current (the visitor is in this part of the site). */
  active?: boolean;
  align?: "start" | "center" | "end";
  /** Called after a link is picked (close a mobile drawer, track…). */
  onNavigate?: (link: NavDropdownLink) => void;
  /** Optional line under the links (« Tout voir »…). */
  footer?: ReactNode;
  /** Open on first render (a showcase, an onboarding hint). */
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const zone = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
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

  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <div
      ref={zone}
      className={cn("relative", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && fine() && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && fine() && setOpen(false)}
      onBlur={(e) => {
        if (!zone.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[14px] text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          (open || active) && "text-foreground",
        )}
      >
        {active ? <Diamond size={5} /> : null}
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true" className={cn("size-3 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-180")}>
          <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className={cn(
              "absolute top-full z-50 w-[min(340px,calc(100vw-2rem))] pt-2",
              align === "center" && "left-1/2 -translate-x-1/2",
              align === "start" && "left-0",
              align === "end" && "right-0",
            )}
          >
            <div className="rounded-xl bg-[var(--surface-1,var(--popover))] p-1.5 text-foreground shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]">
              <ul className="grid gap-0.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      aria-current={link.current ? "page" : undefined}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.(link);
                      }}
                      className="group/item grid grid-cols-[12px_minmax(0,1fr)] gap-x-2 rounded-lg px-3 py-2.5 no-underline outline-none transition-colors duration-200 hover:bg-[var(--surface-2,var(--accent))] focus-visible:bg-[var(--surface-2,var(--accent))] aria-[current=page]:bg-[var(--surface-2,var(--accent))] motion-reduce:transition-none"
                    >
                      <span className="flex h-5 items-center">
                        {link.current ? <Diamond size={6} /> : <span className="size-1 rounded-full bg-muted-foreground/40 transition-colors group-hover/item:bg-primary" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] leading-5 font-medium">{link.label}</span>
                        {link.description ? <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{link.description}</span> : null}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              {footer ? <div className="mt-1 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] px-3 pt-2.5 pb-1.5 text-[12.5px]">{footer}</div> : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
