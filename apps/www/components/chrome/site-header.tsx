"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { BookOpen, Boxes, Download, Menu, MessageSquareText, Moon, Palette, Search, Sparkles, Stamp, Sun, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useLabel } from "@/i18n/labels";
import { useLocalHref } from "@/i18n/use-local-href";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme/theme-provider";
import { BrandMark } from "@/components/site/brand-mark";
import { withThemeTransition } from "@/components/home/theme-transition";
import { LanguageMenu } from "@/components/site/language-menu";
import { USAGE_ICONS } from "@/components/site/usage-icons";
import { FocusFrameButton } from "@/components/dahomey/ui/focus-frame-button";
import { Kbd } from "@/registry/dahomey/ui/kbd";
import { GITHUB_REPO, GITHUB_URL } from "@/lib/site/github";
import type { ChromeData } from "./data";
import { GlowTile, type Tone } from "./parts";
import { GithubMark, GithubStars } from "./github";
import { openContactDialog } from "./contact-dialog";
import { useSiteSearch } from "./site-search";
import { homeAnchor, useFormat } from "./use-format";

/** The logo: the Ifa mark in its tile, the name beside it. */
function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-[10px] bg-surface-2 ring-1 ring-[var(--tk-edge)] max-sm:size-9">
        <BrandMark size={28} className="max-sm:size-6" />
      </span>
      <span className="text-[21px] leading-none font-semibold tracking-[-0.035em] text-foreground max-sm:text-[19px]">Dahomey</span>
    </span>
  );
}

/** One row of a menu card: a glow tile, the label, a count or an arrow. */
function Row({ href, tone, icon, label, meta, onSelect, external }: { href: string; tone: Tone; icon: ReactNode; label: string; meta?: string; onSelect: () => void; external?: boolean }) {
  return (
    <li>
      <a href={href} onClick={onSelect} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="dd-menu-row group">
        <GlowTile tone={tone} size={26}>
          {icon}
        </GlowTile>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {meta && <b>{meta}</b>}
        <span aria-hidden="true" className="dd-menu-arrow rtl:-scale-x-100">
          →
        </span>
      </a>
    </li>
  );
}

function Card({ index, title, text, tinted, children }: { index: number; title: string; text: string; tinted?: boolean; children: ReactNode }) {
  return (
    <div data-tinted={tinted || undefined} className="dd-menu-card">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-[11px] tracking-[0.08em] opacity-70">{String(index).padStart(2, "0")}</span>
        <span className="dd-title text-[22px] leading-none">{title}</span>
      </div>
      <p className="mt-2 text-[13px] leading-snug opacity-70">{text}</p>
      <ul className="mt-4 grid">{children}</ul>
    </div>
  );
}

/** The bar's search field: opens the site's ⌘K search. */
function SearchField() {
  const t = useTranslations("site.header");
  const { openSearch } = useSiteSearch();
  return (
    <span className="dd-search">
      <button
        type="button"
        onClick={openSearch}
        aria-keyshortcuts="Meta+K Control+K"
        className="flex h-[34px] min-w-0 cursor-pointer items-center gap-2 rounded-md bg-surface-1 px-2.5 text-muted-foreground outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring lg:pe-1.5"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        {/* The button's name; visually hidden on small screens, where only the icon shows. */}
        <span className="truncate max-lg:sr-only">{t("search")}</span>
        <Kbd aria-hidden="true" className="ms-auto max-lg:hidden">
          ⌘K
        </Kbd>
      </button>
    </span>
  );
}

export type SiteHeaderProps = {
  data: ChromeData;
  /**
   * `floating` (default): fixed over the page, for pages without a sidebar. `docked`: sticky in the
   * docs shell's content column, beside the sidebar, its menu laid over the page.
   */
  variant?: "floating" | "docked";
  /** Controls placed before the logo (the docs shell's menu and sidebar buttons). */
  leading?: ReactNode;
  /** Hides the logo on wide screens, where the sidebar already shows it. */
  brandOnWide?: boolean;
};

/**
 * The site's bar, on every page: a chamfered hairline frame, the brand, a ruled strip of links,
 * the search, GitHub, the mode and the language, then the framed call to action. « Menu » unfolds
 * three cards and a quick row inside the same frame. The chamfer is drawn on a layer behind the
 * content, so nothing (the language list, the button's brackets) is clipped.
 */
export function SiteHeader({ data, variant = "floating", leading, brandOnWide = true }: SiteHeaderProps) {
  const t = useTranslations("site.header");
  const label = useLabel();
  const local = useLocalHref();
  const { number } = useFormat();
  const { mode, setMode } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const total = number(data.total);
  const docked = variant === "docked";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const next = mode === "dark" ? "light" : "dark";
  const tones: Tone[] = ["primary", "brand2", "brand3"];
  const anchor = (id: string) => homeAnchor(local, id);
  const links = [
    { href: anchor("signatures"), label: t("signatures") },
    { href: anchor("composants"), label: t("demos") },
    { href: anchor("themes"), label: t("themes") },
  ];

  return (
    <div
      data-site-header=""
      className={cn(
        "pointer-events-none z-40",
        docked ? "sticky top-2.5 h-[72px] max-sm:h-[60px]" : "fixed inset-x-0 top-3 px-3 max-sm:top-2 max-sm:px-2",
      )}
    >
      <header
        ref={root}
        data-scrolled={scrolled ? "" : undefined}
        data-open={open || undefined}
        className={cn("dd-nav pointer-events-auto mx-auto max-w-[1400px]", docked ? "absolute inset-x-0 top-0" : "relative")}
      >
        {/* The chamfered ground and its hairline rim, behind everything. */}
        <span aria-hidden="true" className="dd-nav-ground">
          <span className="dd-frame-rim" />
        </span>

        <div className="relative flex h-[72px] items-center gap-2 ps-5 pe-4 max-sm:h-[60px] max-sm:gap-1.5 max-sm:ps-3.5 max-sm:pe-3">
          {leading}
          <Link
            href="/"
            aria-label={t("home")}
            className={cn("me-2 shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring", !brandOnWide && "lg:hidden")}
          >
            <Brand />
          </Link>

          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="dd-ctl gap-2 px-3 font-mono text-[12px] font-medium tracking-[0.08em] uppercase max-sm:order-last max-sm:px-2.5"
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            <span className="max-sm:sr-only">{t("menu")}</span>
          </button>

          <nav aria-label={t("main")} className={cn("ms-1 hidden", docked ? "min-[1560px]:block" : "min-[1240px]:block")}>
            <ul className="dd-strip">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
              <li>
                <Link href="/docs">{t("docs")}</Link>
              </li>
              <li>
                <Link href="/pro" data-testid="pro-cta" className="dd-pro">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  {t("pro")}
                </Link>
              </li>
              <li>
                <button type="button" onClick={openContactDialog}>
                  <MessageSquareText className="size-3.5" aria-hidden="true" />
                  {t("contact")}
                </button>
              </li>
            </ul>
          </nav>

          <div className="ms-auto flex min-w-0 items-center gap-2 max-sm:gap-1.5">
            <SearchField />
            <GithubStars />
            <button
              type="button"
              onClick={(e) => withThemeTransition(() => setMode(next), e)}
              aria-label={mode === "dark" ? t("toLight") : t("toDark")}
              className="dd-ctl w-10 justify-center max-sm:w-9"
            >
              {mode === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <span className="dd-lang max-md:hidden">
              <LanguageMenu />
            </span>
            <FocusFrameButton
              href={local(data.catalogueHref)}
              className="ms-1 shrink-0 text-[13px] max-sm:hidden [&>span:last-child]:h-11 [&>span:last-child]:px-6"
              aria-label={t("catalogueLabel", { total })}
            >
              {t("catalogue")}
            </FocusFrameButton>
          </div>
        </div>

        <div id={panelId} className="dd-nav-panel relative" inert={!open}>
          <div className="min-h-0 overflow-hidden">
            <div className="max-h-[calc(100svh-96px)] overflow-y-auto overscroll-contain px-3 pb-3 sm:px-4 sm:pb-4">
              <div className="grid gap-2 md:grid-cols-3">
                <Card index={1} title={t("library")} text={t("libraryText", { total })}>
                  {data.universes.map((u, i) => {
                    const I = USAGE_ICONS[u.icon];
                    return <Row key={u.id} href={local(u.href)} tone={tones[i % 3]} icon={I ? <I /> : null} label={label(u.label, u.id)} meta={number(u.count)} onSelect={close} />;
                  })}
                </Card>
                <Card index={2} title={t("discover")} text={t("discoverText")}>
                  <Row href={anchor("signatures")} tone="primary" icon={<Stamp />} label={t("signatures")} onSelect={close} />
                  <Row href={anchor("composants")} tone="brand2" icon={<Boxes />} label={t("liveDemos")} onSelect={close} />
                  <Row href={anchor("installation")} tone="brand3" icon={<Download />} label={t("installation")} onSelect={close} />
                  <Row href={anchor("themes")} tone="primary" icon={<Palette />} label={t("themes")} onSelect={close} />
                  <Row href={anchor("pro")} tone="brand2" icon={<Sparkles />} label="Dahomey Pro" onSelect={close} />
                </Card>
                <Card index={3} title={t("start")} text={t("startText")} tinted>
                  <Row href={local("/docs")} tone="brand3" icon={<BookOpen />} label={t("documentation")} onSelect={close} />
                  <Row href={local(data.catalogueHref)} tone="brand3" icon={<Boxes />} label={t("fullCatalogue")} meta={total} onSelect={close} />
                  <Row href={GITHUB_URL} tone="brand3" icon={<GithubMark />} label={t("sourceCode")} onSelect={close} external />
                  <Row href={local("/pro")} tone="brand3" icon={<Sparkles />} label={t("proWaitlist")} onSelect={close} />
                </Card>
              </div>
              <ul className="dd-quick mt-2 grid sm:grid-cols-3">
                <li>
                  <Link href="/docs" onClick={close} className="dd-quick-cell">
                    <BookOpen className="size-4 text-(--dd-ink)" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[14px] font-medium">{t("documentation")}</span>
                      <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground">{t("docsHint")}</span>
                    </span>
                  </Link>
                </li>
                <li>
                  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" onClick={close} className="dd-quick-cell">
                    <GithubMark className="size-4" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[14px] font-medium">GitHub</span>
                      <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground">{GITHUB_REPO}</span>
                    </span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      openContactDialog();
                    }}
                    className="dd-quick-cell"
                  >
                    <MessageSquareText className="size-4 text-(--dd-ink)" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[14px] font-medium">{t("contact")}</span>
                      <span className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground">{t("contactHint")}</span>
                    </span>
                  </button>
                </li>
              </ul>
              {/* On phones the bar keeps only the essentials: the rest lives here. */}
              <div className="mt-2 flex flex-wrap items-center gap-2 md:hidden">
                {/* Mounted only while the menu is open: one language selector on the page at a time. */}
                {open && (
                  <span className="dd-lang">
                    <LanguageMenu />
                  </span>
                )}
                <FocusFrameButton href={local(data.catalogueHref)} className="ms-auto text-[12.5px] sm:hidden" aria-label={t("catalogueLabel", { total })}>
                  {t("catalogue")}
                </FocusFrameButton>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
