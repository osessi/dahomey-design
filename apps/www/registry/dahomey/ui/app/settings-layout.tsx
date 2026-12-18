/*
 * The frame of a settings page: the sections down the side (a vertical tab list whose
 * selected surface slides from one to the next), the chosen section beside it. Narrower than
 * `stackBelow`, the list turns into a row of tabs that scrolls sideways. Arrows, Home and End
 * move between sections (automatic activation, the WAI tabs pattern).
 *
 * Inside a section: `SettingsSection` (a titled group, its footer for the section's own
 * Save), `SettingsRow` (a name and what it does on the left, the control on the right,
 * stacked on a phone) and `tone="danger"` for the irreversible ones.
 */
"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, useControllableState, useWidth } from "@/components/dahomey/app/app-ui";

export type SettingsNavItem = { id: string; label: string; icon?: React.ReactNode; group?: string; badge?: React.ReactNode };

type Ctx = { value: string; base: string };
const SettingsContext = React.createContext<Ctx>({ value: "", base: "" });

export type SettingsLayoutProps = {
  sections: SettingsNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Above the list: the page's name. */
  title?: React.ReactNode;
  /** The list's accessible name. */
  label?: string;
  /** Below this width of the layout, in px, the list becomes a row of tabs. */
  stackBelow?: number;
  className?: string;
  children: React.ReactNode;
};

export function SettingsLayout({ sections, value: valueProp, defaultValue, onValueChange, title, label = "Sections des réglages", stackBelow = 720, className, children }: SettingsLayoutProps) {
  const [value, setValue] = useControllableState(valueProp, defaultValue ?? sections[0]?.id ?? "", onValueChange);
  const [ref, width] = useWidth<HTMLDivElement>();
  const stacked = width > 0 && width < stackBelow;
  const base = React.useId();
  const reduced = useReducedMotion() === true;
  const listRef = React.useRef<HTMLDivElement>(null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = stacked ? ["ArrowLeft", "ArrowRight", "Home", "End"] : ["ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const at = sections.findIndex((s) => s.id === value);
    const forward = e.key === "ArrowDown" || e.key === "ArrowRight";
    const next = e.key === "Home" ? 0 : e.key === "End" ? sections.length - 1 : (at + (forward ? 1 : -1) + sections.length) % sections.length;
    setValue(sections[next].id);
    listRef.current?.querySelector<HTMLElement>(`[data-section="${sections[next].id}"]`)?.focus();
  };

  // Headings between groups of the vertical list.
  const groups: { name?: string; items: SettingsNavItem[] }[] = [];
  for (const s of sections) {
    const last = groups[groups.length - 1];
    if (last && last.name === s.group) last.items.push(s);
    else groups.push({ name: s.group, items: [s] });
  }

  const tab = (s: SettingsNavItem) => {
    const selected = s.id === value;
    return (
      <button
        key={s.id}
        type="button"
        role="tab"
        id={`${base}-tab-${s.id}`}
        aria-selected={selected}
        aria-controls={`${base}-panel-${s.id}`}
        tabIndex={selected ? 0 : -1}
        data-section={s.id}
        onClick={() => setValue(s.id)}
        className={cn(
          "relative isolate flex h-8 shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-medium transition-colors duration-150 motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
          FOCUS,
          selected ? "text-foreground" : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
          !stacked && "w-full",
        )}
      >
        {selected && <motion.span layoutId="settings-selected" aria-hidden="true" className="absolute inset-0 -z-10 rounded-md bg-surface-3" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 40, mass: 0.8 }} />}
        {s.icon && <span aria-hidden="true" className={cn("grid place-items-center", selected && "text-primary")}>{s.icon}</span>}
        <span className="min-w-0 flex-1 truncate">{s.label}</span>
        {s.badge && !stacked && <span className="shrink-0">{s.badge}</span>}
      </button>
    );
  };

  return (
    <SettingsContext.Provider value={{ value, base }}>
      <LayoutGroup id={base}>
        <div ref={ref} data-slot="settings-layout" className={cn(stacked ? "grid gap-5" : "grid grid-cols-[220px_minmax(0,1fr)] gap-8", className)}>
          <div className={cn("min-w-0", !stacked && "sticky top-0 self-start")}>
            {title && <div className={cn("pb-3", stacked ? "px-0" : "px-2.5")}>{title}</div>}
            <div
              ref={listRef}
              role="tablist"
              aria-label={label}
              aria-orientation={stacked ? "horizontal" : "vertical"}
              onKeyDown={onKeyDown}
              className={cn(stacked ? "-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" : "grid gap-4")}
            >
              {stacked
                ? sections.map(tab)
                : groups.map((g, i) => (
                    <div key={g.name ?? i} className="grid gap-px">
                      {g.name && <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{g.name}</p>}
                      {g.items.map(tab)}
                    </div>
                  ))}
            </div>
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </LayoutGroup>
    </SettingsContext.Provider>
  );
}

/** The content of one section; rendered only while it is chosen. */
export function SettingsPanel({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const { value, base } = React.useContext(SettingsContext);
  if (value !== id) return null;
  return (
    <div role="tabpanel" id={`${base}-panel-${id}`} aria-labelledby={`${base}-tab-${id}`} tabIndex={0} className={cn("grid gap-6 outline-none", className)}>
      {children}
    </div>
  );
}

/** A titled group of settings. `footer` holds its own actions (Save); `tone="danger"` for irreversible ones. */
export function SettingsSection({ title, description, footer, tone, children, className }: { title: React.ReactNode; description?: React.ReactNode; footer?: React.ReactNode; tone?: "danger"; children: React.ReactNode; className?: string }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("overflow-hidden rounded-xl bg-surface-1", tone === "danger" && "bg-[color-mix(in_oklab,var(--destructive)_7%,var(--surface-1))]", className)}>
      <header className="px-5 pt-4 pb-1">
        <h2 id={id} className={cn("text-[14px] font-semibold tracking-[-0.01em]", tone === "danger" && "text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]")}>
          {title}
        </h2>
        {description && <p className="mt-0.5 text-[12.5px] leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </header>
      <div className="grid px-5 pb-2 [&>*+*]:shadow-[0_-1px_0_var(--surface-2)]">{children}</div>
      {footer && <footer className="flex flex-wrap items-center justify-end gap-2 bg-surface-2/50 px-5 py-3">{footer}</footer>}
    </section>
  );
}

/** One setting: its name and what it does, then its control. */
export function SettingsRow({ label, description, htmlFor, children, className }: { label: React.ReactNode; description?: React.ReactNode; htmlFor?: string; children: React.ReactNode; className?: string }) {
  const Label = htmlFor ? "label" : "p";
  return (
    <div className={cn("flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6", className)}>
      <div className="min-w-0 sm:max-w-[60%]">
        <Label htmlFor={htmlFor} className="text-[13px] font-medium text-foreground">
          {label}
        </Label>
        {description && <p className="mt-0.5 text-[12.5px] leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:justify-end">{children}</div>
    </div>
  );
}
