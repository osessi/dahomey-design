"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ItemMeta } from "@/lib/registry/types";
import type { DocLink } from "@/lib/site/nav";
import type { UsageNav } from "@/lib/usage/server";
import { cn } from "@/lib/utils";
import { Backdrop } from "@/components/chrome/backdrop";
import type { ChromeData } from "@/components/chrome/data";
import { SiteFooter } from "@/components/chrome/site-footer";
import { SiteHeader } from "@/components/chrome/site-header";
import { useSiteSearch } from "@/components/chrome/site-search";
import { IfaPanel } from "./ifa-panel";
import { ShellContext } from "./shell-context";
import { Sidebar } from "./sidebar";
import { Breadcrumb, ShellLeading } from "./topbar";

export type DocsShellProps = {
  docs: DocLink[];
  items: ItemMeta[];
  version: string;
  /** The sidebar tree by usage, with its counts (lib/usage/server.ts). */
  nav: UsageNav;
  /** The site bar's and footer's data. */
  chrome: ChromeData;
  children: ReactNode;
};

export function DocsShell({ docs, items, version, nav, chrome, children }: DocsShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [ifaOpen, setIfaOpen] = useState(false);
  const [ifaQuery, setIfaQuery] = useState<string | undefined>(undefined);
  const site = useSiteSearch();
  const openSearch = useCallback(() => {
    setDrawerOpen(false);
    site.openSearch();
  }, [site]);

  const openIfa = useCallback(() => {
    setDrawerOpen(false);
    setIfaOpen(true);
  }, []);

  // ?ifa=… (sent by the home page's Ifa field, or a shared link): open the panel and ask it.
  // The URL keeps the request: rewriting it here makes the router remount the shell.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const url = new URL(window.location.href);
      const asked = url.searchParams.get("ifa")?.trim().slice(0, 200);
      if (!asked) return;
      setIfaQuery(asked);
      setIfaOpen(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // ⌘K / Ctrl+K (the site's search, see SiteProviders) and Escape close the drawer.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        setDrawerOpen(false);
      } else if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The mobile drawer is modal: the page behind is inert and does not scroll,
  // and focus goes back to the menu button when it closes.
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (drawerOpen) {
      wasOpen.current = true;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      if (!document.querySelector("dialog[open]") && !ifaOpen) menuButtonRef.current?.focus();
    }
    // ifaOpen is read, not watched: only the drawer closing moves focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  const shell = useMemo(
    () => ({ drawerOpen, setDrawerOpen, collapsed, setCollapsed, openSearch, openIfa, menuButtonRef }),
    [drawerOpen, collapsed, openSearch, openIfa],
  );

  return (
    <ShellContext.Provider value={shell}>
      <div className="dh-shell dd-page min-h-screen bg-background text-foreground">
        <Backdrop rails={false} />
        <Sidebar docs={docs} nav={nav} version={version} />
        <div
          aria-hidden
          onClick={() => setDrawerOpen(false)}
          className={cn(
            "dh-scrim fixed inset-0 z-40 bg-[rgb(13_14_11/0.55)] lg:hidden",
            drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />
        <div inert={drawerOpen} className={cn("px-2.5 pt-2.5 sm:px-5", collapsed ? "lg:ms-0" : "lg:ms-[292px]")}>
          <SiteHeader data={chrome} variant="docked" leading={<ShellLeading />} brandOnWide={collapsed} />
          <Breadcrumb docs={docs} items={items} />
          {children}
          <SiteFooter data={chrome} className="mt-20 mb-2.5" />
        </div>
        <IfaPanel
          open={ifaOpen}
          onOpenChange={(next) => {
            setIfaOpen(next);
            if (!next) setIfaQuery(undefined);
          }}
          items={items}
          initialQuery={ifaQuery}
        />
      </div>
    </ShellContext.Provider>
  );
}
