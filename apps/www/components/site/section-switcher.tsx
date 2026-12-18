"use client";

import { useTranslations } from "next-intl";
import { useCallback, useId, useRef, useState } from "react";
import { useLabel } from "@/i18n/labels";
import type { UsageNav } from "@/lib/usage/server";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { RowIcon } from "./nav-item";
import { VerifiedBadge } from "./verified-badge";
import { useDismiss } from "./use-dismiss";

/** « all », a universe of the usage tree, or the « Par source » group. */
export type Section = string;

/** Narrows the sidebar to one universe of the usage tree (or « Par source »), or shows everything. */
export function SectionSwitcher({
  nav,
  version,
  value,
  onChange,
}: {
  nav: UsageNav;
  version: string;
  value: Section;
  onChange: (section: Section) => void;
}) {
  const t = useTranslations("sidebar");
  const label = useLabel();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const options = [
    { id: "all", label: label("Tout", "all"), icon: "LayoutList", count: nav.total },
    ...nav.universes.filter((u) => u.count > 0).map((u) => ({ id: u.id, label: label(u.label, u.id), icon: u.icon, count: u.count })),
    { id: nav.sources.id, label: label(nav.sources.label, nav.sources.id), icon: nav.sources.icon, count: nav.sources.count },
  ];
  const current = options.find((o) => o.id === value) ?? options[0];

  return (
    <div ref={ref} className="relative mx-2.5">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="dahomey-silver flex w-full items-center gap-2.5 rounded-lg bg-surface-1 px-3 py-2.5 text-start transition-colors hover:bg-surface-2"
      >
        <span className="grid size-7 place-items-center rounded-[7px] bg-[var(--soft)] text-primary">
          <RowIcon name={current.icon} />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block font-semibold leading-tight">{current.label}</b>
          <small className="block text-[11px] text-[var(--faint)]">
            {t("items", { count: current.count })} · v{version}
          </small>
        </span>
        <Icon name="chev" className="text-[var(--faint)]" />
      </button>
      {open && (
        <ul
          id={listId}
          role="menu"
          aria-label={t("section")}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-20 grid gap-0.5 rounded-lg bg-surface-1 p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.28)] ring-1 ring-border"
        >
          {options.map((option) => {
            const selected = option.id === value;
            return (
              <li key={option.id} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-start transition-colors hover:bg-surface-2",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <RowIcon name={option.icon} className={cn(selected && "text-primary")} />
                  <span className="flex-1">{option.label}</span>
                  <span className="font-mono text-[11px] text-[var(--faint)]">{option.count}</span>
                  {selected && <VerifiedBadge size={14} active />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
