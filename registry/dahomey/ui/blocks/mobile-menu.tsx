"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Diamond } from "@/components/dahomey/ui/diamond";

export type MobileMenuGroup = { title?: string; links: { label: string; href: string; current?: boolean }[] };

/** Three lines that fold into a cross. */
function Burger({ open }: { open: boolean }) {
  const t = { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] as const };
  return (
    <span aria-hidden="true" className="relative block h-3 w-4">
      <motion.span className="absolute left-0 h-[1.5px] w-4 rounded-full bg-current" initial={false} animate={open ? { top: 5, rotate: 45 } : { top: 0, rotate: 0 }} transition={t} />
      <motion.span className="absolute top-[5px] left-0 h-[1.5px] w-4 rounded-full bg-current" initial={false} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.4 : 1 }} transition={t} />
      <motion.span className="absolute left-0 h-[1.5px] w-2.5 rounded-full bg-current" initial={false} animate={open ? { top: 5, rotate: -45, width: 16 } : { top: 10, rotate: 0, width: 10 }} transition={t} />
    </span>
  );
}

/**
 * A compact menu for small screens: a burger that folds into a cross opens a panel of link
 * groups under it, the rows sliding in one after the other. Closes on a pick, a click outside
 * and Escape (focus back on the button). Under prefers-reduced-motion it simply fades.
 */
export function MobileMenu({
  groups,
  cta,
  align = "end",
  onNavigate,
  defaultOpen = false,
  className,
}: {
  groups: MobileMenuGroup[];
  /** A last full-width action (« Nous contacter »…). */
  cta?: { label: string; href: string };
  align?: "start" | "end";
  onNavigate?: (href: string) => void;
  /** Open on first render (a showcase, an onboarding hint). */
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const zone = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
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
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (href: string) => {
    setOpen(false);
    onNavigate?.(href);
  };
  let row = 0;

  return (
    <div ref={zone} className={cn("relative", className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen((v) => !v)}
        className="grid size-10 place-items-center rounded-lg bg-[var(--surface-2,var(--accent))] text-foreground outline-none transition-colors duration-200 hover:bg-[var(--surface-3,var(--accent))] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
      >
        <Burger open={open} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.nav
            id={id}
            aria-label="Menu"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
            className={cn(
              "absolute top-[calc(100%+10px)] z-50 w-[min(300px,calc(100vw-1.5rem))] rounded-xl bg-[var(--surface-1,var(--popover))] p-2 text-foreground shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]",
              align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            )}
          >
            {groups.map((group, g) => (
              <div key={group.title ?? g} className={cn(g > 0 && "mt-1.5 border-t border-[color-mix(in_srgb,var(--foreground)_8%,transparent)] pt-1.5")}>
                {group.title ? <p className="px-3 pt-1.5 pb-1 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">{group.title}</p> : null}
                <ul>
                  {group.links.map((link) => {
                    const i = row++;
                    return (
                      <motion.li
                        key={link.href}
                        initial={reduced ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.28, delay: 0.04 + i * 0.03, ease: [0.2, 0.8, 0.2, 1] }}
                      >
                        <a
                          href={link.href}
                          aria-current={link.current ? "page" : undefined}
                          onClick={() => pick(link.href)}
                          className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-[15px] text-muted-foreground no-underline outline-none transition-colors duration-200 hover:bg-[var(--surface-2,var(--accent))] hover:text-foreground focus-visible:bg-[var(--surface-2,var(--accent))] focus-visible:text-foreground aria-[current=page]:text-foreground motion-reduce:transition-none"
                        >
                          {link.current ? <Diamond size={6} /> : null}
                          {link.label}
                        </a>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {cta ? (
              <a
                href={cta.href}
                onClick={() => pick(cta.href)}
                className="mt-2 flex h-11 items-center justify-center rounded-lg bg-primary text-[13px] font-semibold tracking-[0.04em] text-primary-foreground uppercase no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1,var(--popover))]"
              >
                {cta.label}
              </a>
            ) : null}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
