"use client";

import { useFetchSearch, useStaticSearch } from "fumadocs-core/search/client";
import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { useRouter } from "@/i18n/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { searchFlags } from "@/lib/flags/palette-search";
import { searchIcons, type IconHit } from "@/lib/icons/palette-search";
import { searchLogos } from "@/lib/logos/palette-search";
import type { DocLink, NavGroup } from "@/lib/site/nav";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";

type Hit = { id: string; url: string; title: string; icon: IconName; context?: string; sub?: boolean };

/** Plain text of a search snippet (they are Markdown). */
const plain = (text: string) => text.replace(/[*_`#>[\]]/g, "").replace(/\s+/g, " ").trim();

/**
 * The search engine: the server's /api/search, or, on a static deployment (NEXT_PUBLIC_SEARCH_INDEX,
 * read at build time), the same index exported at build time and searched in the browser. Same results.
 */
const SEARCH_INDEX = process.env.NEXT_PUBLIC_SEARCH_INDEX;
const useSiteSearch = SEARCH_INDEX ? () => useStaticSearch({ from: SEARCH_INDEX }) : () => useFetchSearch({ api: "/api/search" });

/** ⌘K search over the guides and the registry (fumadocs-core). */
export function SearchDialog({
  open,
  onOpenChange,
  docs,
  groups,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  docs: DocLink[];
  groups: NavGroup[];
}) {
  const t = useTranslations("searchDialog");
  const label = useLabel();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const listId = useId();
  const { search, onSearchChange, isLoading, data } = useSiteSearch();
  const [cursor, setCursor] = useState(0);
  const [iconHits, setIconHits] = useState<{ query: string; hits: (IconHit & { icon: IconName })[] }>({ query: "", hits: [] });

  // Icons of the library (/icons), searched apart: their data loads on the first query.
  useEffect(() => {
    const query = search.trim();
    if (!query) return;
    let live = true;
    const timer = window.setTimeout(() => {
      // Icons, logos and flags: each source that fails just adds nothing.
      const tagged = <T extends IconHit>(p: Promise<T[]>, icon: IconName) => p.then((hits) => hits.map((h) => ({ ...h, icon })), () => []);
      Promise.all([tagged(searchIcons(query), "icons"), tagged(searchLogos(query), "star"), tagged(searchFlags(query), "wave")]).then(
        (lists) => live && setIconHits({ query, hits: lists.flat() }),
      );
    }, 120);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [search]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.select();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const suggestions = useMemo<Hit[]>(
    () => [
      ...docs.map((d) => ({ id: d.href, url: d.href, title: label(d.title), icon: d.icon, context: label("Démarrer") })),
      ...groups.flatMap((g) =>
        g.rows.map((r) => ({ id: r.href, url: r.href, title: label(r.title), icon: r.icon, context: label(g.label) })),
      ),
    ],
    [docs, groups, label],
  );

  const hits = useMemo<Hit[]>(() => {
    if (!search.trim()) return [];
    const icons = new Map(suggestions.map((s) => [s.url, s.icon]));
    const out: Hit[] = [];
    for (const item of data?.items ?? []) {
      if ("rows" in item) continue;
      const isPage = item.type === "page";
      // A component matches as a whole; its indexed name and tags are not worth a line each.
      if (!isPage && item.url.startsWith("/docs/components/")) continue;
      out.push({
        id: item.id,
        url: item.url,
        title: plain(item.content),
        icon: isPage ? (icons.get(item.url) ?? "book") : item.type === "heading" ? "text" : "arrow",
        context: isPage ? item.breadcrumbs?.join(" / ") : undefined,
        sub: !isPage,
      });
    }
    // The previous icon hits stay until the next ones arrive: no flicker while typing.
    for (const hit of iconHits.hits) out.push(hit);
    return out;
  }, [data, search, suggestions, iconHits]);

  const list = search.trim() ? hits : suggestions;
  const active = Math.min(cursor, Math.max(list.length - 1, 0));

  const go = (hit: Hit | undefined) => {
    if (!hit) return;
    onOpenChange(false);
    router.push(hit.url);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("label")}
      onClose={() => onOpenChange(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
      className="dh-search m-auto mt-[12vh] w-[min(640px,calc(100vw-24px))] max-w-none overflow-hidden rounded-[14px] bg-surface-1 p-0 text-foreground shadow-[0_24px_64px_rgb(0_0_0/0.35)] ring-1 ring-border"
    >
      <div className="flex items-center gap-2.5 border-b border-border px-4">
        <Icon name="search" className="text-[var(--faint)]" />
        <input
          ref={inputRef}
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value);
            setCursor(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((active + 1) % Math.max(list.length, 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setCursor((active - 1 + list.length) % Math.max(list.length, 1));
            } else if (event.key === "Enter") {
              event.preventDefault();
              go(list[active]);
            }
          }}
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={list[active] ? `${listId}-${active}` : undefined}
          aria-label={t("search")}
          placeholder={t("placeholder")}
          className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[var(--faint)]"
        />
        <kbd className="rounded bg-surface-3 px-1.5 py-px font-mono text-[11px] text-muted-foreground">{t("esc")}</kbd>
      </div>

      <div className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
        {!search.trim() && <p className="px-2.5 pt-1 pb-2 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">{t("pages")}</p>}
        <ul id={listId} role="listbox" aria-label={t("results")} className="grid grid-cols-[minmax(0,1fr)] gap-px">
          {list.map((hit, i) => (
            <li
              key={`${hit.id}-${i}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setCursor(i)}
              onClick={() => go(hit)}
              className={cn(
                "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5",
                hit.sub && "ps-8",
                i === active ? "bg-surface-2 text-foreground" : "text-muted-foreground",
              )}
            >
              <Icon name={hit.icon} className={cn(i === active && "text-primary")} />
              <span className={cn("min-w-0 flex-1 truncate", !hit.sub && "font-medium")}>{hit.title}</span>
              {hit.context && <span className="shrink-0 text-xs text-[var(--faint)]">{hit.context}</span>}
              {i === active && <Icon name="enter" className="size-3.5 text-[var(--faint)]" />}
            </li>
          ))}
        </ul>
        {search.trim() && !isLoading && data && hits.length === 0 && iconHits.query === search.trim() && (
          <p className="px-2.5 py-8 text-center text-muted-foreground">{t("none", { query: search.trim() })}</p>
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 text-xs text-[var(--faint)]">
        <span>
          <kbd className="font-mono">↑↓</kbd> {t("navigate")}
        </span>
        <span>
          <kbd className="font-mono">↵</kbd> {t("open")}
        </span>
        <span className="ms-auto">{t("scope")}</span>
      </div>
    </dialog>
  );
}
