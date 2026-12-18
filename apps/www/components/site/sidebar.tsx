"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useLabel } from "@/i18n/labels";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DocLink } from "@/lib/site/nav";
import type { UsageNav } from "@/lib/usage/server";
import { Button } from "@/registry/dahomey/ui/button";
import { BrandMark } from "./brand-mark";
import { LazyOrb } from "./lazy-orb";
import { Icon } from "./icons";
import { NavItem } from "./nav-item";
import { SectionSwitcher, type Section } from "./section-switcher";
import { useShell } from "./shell-context";
import { ThemeDock } from "./theme-dock";

const trim = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path);

/** The logo's sign: 1 single, 2 double, read column by column. */

const SIDEBAR_SCROLL_KEY = "dh-sidebar-scroll";
const SIDEBAR_ANCHOR_KEY = "dh-sidebar-anchor";

function readAnchor(): { href: string; offset: number } | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(SIDEBAR_ANCHOR_KEY) ?? "null");
    return value && typeof value.href === "string" && typeof value.offset === "number" ? value : null;
  } catch {
    return null;
  }
}

/** How well a row's href matches the page: its own query (`?theme=…`) must be there; a longer path wins. */
function matchScore(href: string, pathname: string, search: string): number {
  const [path, query] = href.split("?");
  if (query) {
    const [key, value] = query.split("=");
    return pathname === path && new URLSearchParams(search).getAll(key).includes(value) ? path.length + 1000 : -1;
  }
  if (pathname === path) return path.length + 500;
  return pathname.startsWith(`${path}/`) ? path.length : -1;
}

export function Sidebar({ docs, nav, version }: { docs: DocLink[]; nav: UsageNav; version: string }) {
  const t = useTranslations("sidebar");
  const pathname = trim(usePathname() ?? "/");
  const { drawerOpen, setDrawerOpen, collapsed, setCollapsed, openSearch } = useShell();
  const [section, setSection] = useState<Section>("all");
  const close = () => setDrawerOpen(false);
  // The query of the page (library rows open a filtered catalogue): read after hydration, the pages are static.
  // Catalogues that change their filter in place announce it with a « dh:search » event.
  const [search, setSearch] = useState("");
  useEffect(() => {
    const read = () => setSearch(window.location.search);
    read();
    window.addEventListener("dh:search", read);
    window.addEventListener("popstate", read);
    return () => {
      window.removeEventListener("dh:search", read);
      window.removeEventListener("popstate", read);
    };
  }, [pathname]);
  const sections = section === "all" ? nav.sections : nav.sections.filter((s) => s.universe === section);
  // One row is lit: the one that matches the page best (a filtered library row before its bare page).
  const rows: { href: string; pages?: string[] }[] = [...nav.sections.flatMap((s) => s.subs), ...nav.sources.rows];
  const activeHref = rows.reduce<{ href: string | null; score: number }>(
    (best, row) => {
      // A Dahomey component's page lights the sub-section it is filed in.
      const score = row.pages?.includes(pathname) ? 2000 : matchScore(row.href, pathname, search);
      return score > best.score ? { href: row.href, score } : best;
    },
    { href: null, score: -1 },
  ).href;
  const showSources = section === "all" || section === nav.sources.id;
  const closeRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // The sidebar stays where the reader left it. A click remembers where the clicked entry sat in the
  // menu; on the next page (catalogue layouts remount the sidebar, and the menu can change) that entry
  // is put back at the same height. A reload restores the saved scroll position. Part of the menu
  // renders after mount, so the position is re-applied while the menu grows, until the reader scrolls.
  const userScrolled = useRef(false);
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    userScrolled.current = false;
    const anchor = readAnchor();
    const saved = Number(sessionStorage.getItem(SIDEBAR_SCROLL_KEY));
    const apply = () => {
      if (userScrolled.current) return;
      // Links carry the language prefix (/en/…): compare with the public path, not the French one.
      const here = trim(window.location.pathname);
      const link = anchor?.href === here ? nav.querySelector<HTMLElement>(`a[href="${CSS.escape(here)}"]`) : null;
      if (link && anchor) {
        nav.scrollTop += link.getBoundingClientRect().top - nav.getBoundingClientRect().top - anchor.offset;
      } else if (saved > 0) {
        nav.scrollTop = saved;
      } else {
        nav.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
      }
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(nav.scrollTop));
    };
    apply();
    const grow = new ResizeObserver(apply);
    for (const child of Array.from(nav.children)) grow.observe(child);
    const mine = () => {
      userScrolled.current = true;
    };
    // A click on an entry records where it sits before the page changes.
    const remember = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest("a");
      if (!link || !nav.contains(link)) return;
      const href = link.getAttribute("href");
      if (!href?.startsWith("/")) return;
      const offset = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      sessionStorage.setItem(SIDEBAR_ANCHOR_KEY, JSON.stringify({ href: trim(href), offset }));
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(nav.scrollTop));
    };
    const events = ["wheel", "touchstart", "keydown"] as const;
    for (const e of events) nav.addEventListener(e, mine, { passive: true });
    nav.addEventListener("click", remember, true);
    const stop = window.setTimeout(() => grow.disconnect(), 3000);
    return () => {
      grow.disconnect();
      window.clearTimeout(stop);
      for (const e of events) nav.removeEventListener(e, mine);
      nav.removeEventListener("click", remember, true);
    };
  }, [pathname]);

  // Opening the drawer moves focus into it.
  useEffect(() => {
    if (drawerOpen) closeRef.current?.focus();
  }, [drawerOpen]);

  return (
    // A div with a landmark role: an <aside> may not take the dialog role it has as a drawer.
    <div
      id="docs-sidebar"
      aria-label={t("label")}
      // Below 1024px the open sidebar is a modal drawer.
      role={drawerOpen ? "dialog" : "complementary"}
      aria-modal={drawerOpen || undefined}
      data-open={drawerOpen ? "" : undefined}
      data-collapsed={collapsed ? "" : undefined}
      className="dh-side fixed top-2.5 bottom-2.5 start-2.5 z-50 flex w-[272px] max-w-[calc(100vw-20px)] flex-col overflow-hidden rounded-[14px] bg-[var(--panel)]"
    >
      <div className="flex items-center gap-2.5 px-3.5 pt-4 pb-3">
        <Link href="/" onClick={close} className="flex items-center gap-2.5 text-base font-semibold tracking-[-0.02em]">
          <BrandMark size={28} />
          Dahomey
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title={t("collapse")}
          aria-label={t("collapseSidebar")}
          onClick={() => {
            setDrawerOpen(false);
            setCollapsed(true);
          }}
          className="ms-auto hidden size-[30px] text-[var(--faint)] lg:inline-flex"
        >
          <Icon name="panel" className="size-4 shrink-0 rtl:-scale-x-100" />
        </Button>
        <Button
          ref={closeRef}
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("closeMenu")}
          onClick={close}
          className="ms-auto size-[30px] text-[var(--faint)] lg:hidden"
        >
          <Icon name="close" />
        </Button>
      </div>

      <SectionSwitcher nav={nav} version={version} value={section} onChange={setSection} />

      <button
        type="button"
        onClick={openSearch}
        className="mx-2.5 mt-2.5 mb-1.5 flex h-[34px] items-center gap-2 rounded-lg bg-surface-1 px-2.5 text-[var(--faint)] transition-colors hover:text-foreground"
      >
        <Icon name="search" />
        <span className="flex-1 text-start">{t("search")}</span>
        <kbd className="rounded bg-surface-3 px-[5px] py-px font-mono text-[11px] text-muted-foreground">⌘K</kbd>
      </button>

      <nav
        ref={navRef}
        onScroll={(e) => {
          // Only the reader's own scrolling is remembered, not the restore while the menu is still growing.
          if (!userScrolled.current) return;
          sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(e.currentTarget.scrollTop));
          sessionStorage.removeItem(SIDEBAR_ANCHOR_KEY);
        }}
        className="dh-nav flex-1 overflow-y-auto px-2.5 pt-2 pb-3.5"
      >
        {section === "all" && docs.length > 0 && (
          <NavSection title="Démarrer" id="demarrer">
            {docs.map((doc) => (
              <NavItem
                key={doc.href}
                href={doc.href}
                title={doc.title}
                icon={doc.icon}
                badge={doc.badge}
                active={trim(doc.href) === pathname}
                onNavigate={close}
              />
            ))}
          </NavSection>
        )}
        {sections.map((group) => (
          <NavSection key={group.id} id={group.id} title={group.label} count={group.count} testId={`nav-group-${group.id}`}>
            {group.subs.map((row) => (
              <NavItem key={row.id} id={row.id} href={row.href} title={row.label} icon={row.icon} count={row.count} active={row.href === activeHref} onNavigate={close} />
            ))}
          </NavSection>
        ))}
        {showSources && (
          <NavSection id={nav.sources.id} title={nav.sources.label} count={nav.sources.count} testId="nav-group-par-source">
            {nav.sources.rows.map((row) => (
              <NavItem key={row.id} id={row.id} href={row.href} title={row.label} icon={row.icon} count={row.count} active={row.href === activeHref} onNavigate={close} />
            ))}
          </NavSection>
        )}
      </nav>

      <div className="grid gap-2 p-2.5">
        <IfaCard />
        <ThemeDock />
      </div>
    </div>
  );
}

function NavSection({
  id,
  title,
  count,
  testId,
  children,
}: {
  /** Stable id of the node (usage taxonomy), the first key of its translation. */
  id?: string;
  title: string;
  count?: number;
  testId?: string;
  children: React.ReactNode;
}) {
  const label = useLabel();
  return (
    <section data-testid={testId} className="grid grid-cols-[minmax(0,1fr)] gap-px">
      <h2 className="flex items-center justify-between px-2.5 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
        {label(title, id)}
        {count !== undefined && (
          <span data-testid={testId ? `${testId}-count` : undefined} className="font-mono font-normal">
            {count}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}

/** Opens the « Demande à Ifa » panel. The orb is decorative: the button is named by its text. */
function IfaCard() {
  const t = useTranslations("sidebar");
  const { openIfa } = useShell();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={openIfa}
      className="flex w-full items-center gap-3 rounded-xl bg-surface-1 p-2.5 text-start transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <LazyOrb state="listening" size={42} followPointer aria-hidden className="shrink-0" />
      <span className="min-w-0 flex-1">
        <b className="block text-[13px] font-semibold">{t("askIfa")}</b>
        <span className="block truncate text-xs text-muted-foreground">{t("askIfaText")}</span>
      </span>
    </button>
  );
}
