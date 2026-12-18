/*
 * The surfaces of one record (Activité, Notes, Fichiers…) as links, with a one-pixel rule
 * and an underline in the theme colour that slides to the current tab.
 *
 * Links, not a tab widget: each surface is a route, so the address bar says what is on
 * screen, the back button works and a surface can be shared. Pass the router's link
 * component through `render`. With `onSelect` instead, the tabs act as buttons for content
 * already on the page. Below the row's width the row scrolls sideways on its own.
 *
 * Original Dahomey code.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type RecordTabLinkProps = {
  href: string;
  className: string;
  "aria-current": "page" | undefined;
  "data-active": "" | undefined;
  onClick?: (event: React.MouseEvent) => void;
  children: React.ReactNode;
};

export type RecordTabItem = {
  href: string;
  label: string;
  active: boolean;
  icon?: React.ReactNode;
  /** A number after the label. */
  count?: number;
};

export type RecordTabsProps = {
  /** What the tabs move through, for a screen reader: « Sections du contact ». */
  label: string;
  tabs: RecordTabItem[];
  /** The host's link component (Next `Link`). Spread every prop onto it. Default: `<a>`. */
  render?: (props: RecordTabLinkProps) => React.ReactNode;
  /** Called on click instead of following the link (content already on the page). */
  onSelect?: (href: string) => void;
  className?: string;
};

const TAB =
  "relative inline-flex h-10 shrink-0 items-center gap-1.5 px-0.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring data-active:text-foreground motion-reduce:transition-none [&_svg]:size-4";

export function RecordTabs({ label, tabs, render, onSelect, className }: RecordTabsProps) {
  const navRef = React.useRef<HTMLElement>(null);
  const [bar, setBar] = React.useState<{ left: number; width: number } | null>(null);
  const activeHref = tabs.find((t) => t.active)?.href;

  React.useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const el = nav.querySelector<HTMLElement>("[data-active]");
      setBar(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
      el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [activeHref, tabs.length]);

  return (
    <div className={cn("relative shadow-[inset_0_-1px_0_var(--border)]", className)} data-slot="record-tabs">
      <nav ref={navRef} aria-label={label} className="relative flex items-center gap-5 overflow-x-auto [scrollbar-width:none] md:gap-6 [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const props: RecordTabLinkProps = {
            href: tab.href,
            className: TAB,
            "aria-current": tab.active ? "page" : undefined,
            "data-active": tab.active ? "" : undefined,
            onClick: onSelect
              ? (e) => {
                  e.preventDefault();
                  onSelect(tab.href);
                }
              : undefined,
            children: (
              <>
                {tab.icon && (
                  <span aria-hidden="true" className="flex shrink-0">
                    {tab.icon}
                  </span>
                )}
                {tab.label}
                {tab.count !== undefined && (
                  <span className="rounded-[5px] bg-surface-2 px-1.5 font-mono text-[11px] font-normal text-muted-foreground tabular-nums">{tab.count.toLocaleString("fr-FR")}</span>
                )}
              </>
            ),
          };
          return <React.Fragment key={tab.href}>{render ? render(props) : <a {...props} />}</React.Fragment>;
        })}
        {bar && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-primary transition-[translate,width] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
            style={{ width: bar.width, translate: `${bar.left}px 0` }}
          />
        )}
      </nav>
    </div>
  );
}
