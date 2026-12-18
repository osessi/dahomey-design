/*
 * Navigation rows that move as one. Two shared layers travel between the rows of a rail:
 * the hover highlight, which follows the pointer and the keyboard focus with a stiff,
 * well-damped spring (it arrives before the eye asks, without overshoot), and the selected
 * surface, which slides to the row you navigated to. Each is one element re-homed by
 * Motion's shared layout, so crossing the list quickly never leaves a trail.
 *
 * Collapsed, the rail keeps only the glyphs, each with its name in a tooltip and in its
 * accessible name. Up and Down (Home, End) walk the rows. Reduced motion: every travel is a cut.
 */
"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, type Transition } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { countLabel } from "@/components/dahomey/app/app-core";

/** The transitions of the shared layers, or instant cuts when the person asked for less motion. */
export function railTransitions(reduced: boolean): { follow: Transition; settle: Transition; fade: Transition } {
  if (reduced) return { follow: { duration: 0 }, settle: { duration: 0 }, fade: { duration: 0 } };
  return {
    follow: { type: "spring", stiffness: 700, damping: 46, mass: 0.6 },
    settle: { type: "spring", stiffness: 460, damping: 40, mass: 0.8 },
    fade: { duration: 0.12 },
  };
}

type LinkComponent = React.ElementType<{ href: string; className?: string; children?: React.ReactNode } & Record<string, unknown>>;

type RailState = { collapsed: boolean; hovered: string | null; setHovered: (id: string | null) => void; link: LinkComponent; soonLabel: string };
const RailContext = React.createContext<RailState | null>(null);

/** Whether the surrounding rail shows glyphs only. The app shell provides it. */
export const RailCollapsedContext = React.createContext(false);

export type NavRailProps = {
  /** The navigation's accessible name. */
  label?: string;
  /** Glyphs only, names in tooltips. Defaults to the app shell's state. */
  collapsed?: boolean;
  /** The link component of your router (Next `Link`): gets `href`, `className`, `aria-current` and the rest. */
  linkAs?: LinkComponent;
  /** The words of a row that is not available yet. */
  soonLabel?: string;
  className?: string;
  children: React.ReactNode;
};

/** A list of navigation rows sharing one hover highlight and one selected surface. */
export function NavRail({ label = "Navigation principale", collapsed, linkAs = "a", soonLabel = "Bientôt", className, children }: NavRailProps) {
  const id = React.useId();
  const fromShell = React.useContext(RailCollapsedContext);
  const isCollapsed = collapsed ?? fromShell;
  const [hovered, setHovered] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLElement>(null);

  // Up/Down walk the rows, Home/End jump to the ends: one Tab stop per row stays, arrows add speed.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const rows = [...(ref.current?.querySelectorAll<HTMLElement>("[data-rail-row]") ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
    rows[next]?.focus();
  };

  return (
    <LayoutGroup id={id}>
      <RailContext.Provider value={{ collapsed: isCollapsed, hovered, setHovered, link: linkAs, soonLabel }}>
        <Tooltip.Provider delay={300}>
          <nav
            ref={ref}
            aria-label={label}
            data-slot="nav-rail"
            data-collapsed={isCollapsed || undefined}
            onKeyDown={onKeyDown}
            onPointerLeave={() => setHovered(null)}
            className={cn("flex flex-col gap-4", isCollapsed && "items-center", className)}
          >
            {children}
          </nav>
        </Tooltip.Provider>
      </RailContext.Provider>
    </LayoutGroup>
  );
}

/** A titled group of rows. The title hides on the collapsed rail; a hairline gap marks the group. */
export function NavRailSection({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  const rail = React.useContext(RailContext);
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={title ? id : undefined} className={cn("grid w-full gap-px", className)}>
      {title && (
        <p id={id} className={cn("px-2 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase", rail?.collapsed && "sr-only")}>
          {title}
        </p>
      )}
      <ul className={cn("grid gap-px", rail?.collapsed && "justify-items-center")}>{children}</ul>
    </div>
  );
}

export type NavRailItemProps = {
  href: string;
  label: string;
  /** A 16 px glyph. */
  icon: React.ReactNode;
  /** The row of the current page: carries the selected surface and `aria-current="page"`. */
  active?: boolean;
  /** A count (0 hides it, past 99 « 99+ ») or any short trailing node. */
  badge?: number | React.ReactNode;
  /** The accessible name and tooltip when they should say more than the label (« Messages, 3 non lus »). */
  description?: string;
  /** Decided but not available yet: greyed, not a link, « Bientôt ». */
  soon?: boolean;
  onClick?: React.MouseEventHandler;
};

const ROW =
  "group/row relative isolate flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/60";

/** One row of a rail: a link with its glyph, label and badge. */
export function NavRailItem({ href, label, icon, active = false, badge, description, soon = false, onClick }: NavRailItemProps) {
  const rail = React.useContext(RailContext);
  const reduced = useReducedMotion() === true;
  const t = railTransitions(reduced);
  const collapsed = rail?.collapsed ?? false;
  const hovered = rail?.hovered === href;
  const Link = rail?.link ?? "a";
  const count = typeof badge === "number" ? countLabel(badge) : null;
  const name = description ?? (soon ? `${label}, ${(rail?.soonLabel ?? "Bientôt").toLowerCase()}` : count ? `${label}, ${count}` : label);

  const enter = () => rail?.setHovered(href);
  const leave = () => rail?.setHovered(null);

  const body = (
    <>
      <AnimatePresence initial={false}>
        {hovered && !active && !soon && (
          <motion.span
            key="hover"
            layoutId="rail-hover"
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-md bg-surface-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ layout: t.follow, opacity: t.fade }}
          />
        )}
      </AnimatePresence>
      {active && <motion.span layoutId="rail-selected" aria-hidden="true" data-slot="rail-selected" className="absolute inset-0 -z-10 rounded-md bg-surface-3" transition={{ layout: t.settle }} />}
      <span aria-hidden="true" className={cn("relative grid size-4 shrink-0 place-items-center transition-colors duration-150 [&_svg]:size-4", active ? "text-primary" : "text-current")}>
        {icon}
        {collapsed && count && <span className="absolute -top-1 -right-1.5 size-2 rounded-full bg-primary ring-2 ring-[var(--rail-bg,var(--background))]" />}
      </span>
      {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
      {!collapsed && (soon || count) && <span className="sr-only">, </span>}
      {!collapsed && soon && <span className="rounded-full bg-surface-2 px-1.5 text-[10px] leading-4 font-medium text-muted-foreground">{rail?.soonLabel ?? "Bientôt"}</span>}
      {!collapsed && !soon && count && (
        <motion.span
          key={count}
          initial={reduced ? false : { scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 30 }}
          className={cn("min-w-5 rounded-full px-1.5 text-center font-mono text-[11px] leading-5 tabular-nums", active ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted-foreground group-hover/row:bg-surface-3")}
        >
          {count}
        </motion.span>
      )}
      {!collapsed && !soon && badge !== undefined && typeof badge !== "number" && badge}
    </>
  );

  const shared = {
    "data-rail-row": "",
    // Collapsed, the row shows no text: its name says it all. Open, the visible words are the name.
    "aria-label": collapsed || description ? name : undefined,
    onPointerEnter: enter,
    onFocus: enter,
    onBlur: leave,
    className: cn(
      ROW,
      "transition-colors duration-150 motion-reduce:transition-none",
      soon ? "cursor-default text-muted-foreground/70" : active ? "text-foreground" : "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
      collapsed && "size-8 justify-center px-0",
    ),
  };

  const element = soon ? (
    <div role="link" tabIndex={0} aria-disabled="true" {...shared}>
      {body}
    </div>
  ) : (
    <Link href={href} aria-current={active ? "page" : undefined} data-active={active || undefined} onClick={onClick} {...shared}>
      {body}
    </Link>
  );

  return (
    <li className={cn("flex", collapsed ? "justify-center" : "w-full")}>
      {collapsed ? (
        <Tooltip.Root>
          <Tooltip.Trigger render={element} />
          <Tooltip.Portal>
            <Tooltip.Positioner side="right" sideOffset={10} className="z-50">
              <Tooltip.Popup className="origin-(--transform-origin) rounded-sm bg-foreground px-2 py-1 text-xs text-background transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 data-instant:transition-none motion-reduce:transition-none">
                {label}
                {soon ? ` · ${rail?.soonLabel ?? "Bientôt"}` : count ? ` · ${count}` : ""}
              </Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      ) : (
        element
      )}
    </li>
  );
}
