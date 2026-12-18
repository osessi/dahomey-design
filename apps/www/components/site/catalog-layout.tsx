"use client";

import { createContext, useContext, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useTranslations } from "next-intl";
import { useLabel } from "@/i18n/labels";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/dahomey/ui/button";
import { Icon } from "./icons";

/** From this width the collection panel is a column; below, a bar that opens a sheet. */
export const CATALOG_WIDE_QUERY = "(min-width: 1280px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(CATALOG_WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** The server renders the wide layout; CSS hides the column below 1280px until hydration. */
const useWide = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(CATALOG_WIDE_QUERY).matches,
    () => true,
  );

type CatalogState = {
  wide: boolean;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
};

const CatalogContext = createContext<CatalogState | null>(null);

function useCatalog(): CatalogState {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("CollectionPanel must be used inside <CatalogLayout>");
  return value;
}

/**
 * The work area of a catalogue page, inside the docs shell: the collection
 * panel (its own filters) as a second column, then the content, centred.
 */
export function CatalogLayout({ panel, children, className }: { panel: ReactNode; children: ReactNode; className?: string }) {
  const wide = useWide();
  const [collapsed, setCollapsed] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const state = useMemo(() => ({ wide, collapsed, setCollapsed, sheetOpen, setSheetOpen }), [wide, collapsed, sheetOpen]);

  return (
    <CatalogContext.Provider value={state}>
      <div
        data-testid="catalog-layout"
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-x-5 px-1 pt-6 pb-16 sm:px-3.5 xl:px-0 xl:pt-7",
          !collapsed && "xl:grid-cols-[216px_minmax(0,1fr)]",
          className,
        )}
      >
        {panel}
        <main className="min-w-0">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </CatalogContext.Provider>
  );
}

export type CollectionPanelProps = {
  /** Names the panel, its bar and its sheet: « Catégories », « Signes principaux »… */
  title: string;
  /** The current choice, shown in the bar when the panel is folded or narrow. */
  summary?: string;
  /** Links under the list (the matching component page, for example). */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * The catalogue's own navigation. Wide: a sticky column beside the content,
 * foldable. Narrow (or folded): a bar at the top of the content; on narrow
 * screens it opens the same list in a sheet, closed again by any pick.
 */
export function CollectionPanel({ title: frTitle, summary: frSummary, footer, children }: CollectionPanelProps) {
  const t = useTranslations("catalog");
  const label = useLabel();
  // Titles and summaries come in French from the pages: translated by the shared label table.
  const title = label(frTitle);
  const summary = frSummary === undefined ? undefined : label(frSummary);
  const { wide, collapsed, setCollapsed, sheetOpen, setSheetOpen } = useCatalog();
  const open = sheetOpen && !wide;
  // A link to a section of the page keeps the scroll it asked for: focus does not jump back to the bar.
  const keepScroll = useRef(false);

  const onPick = (event: MouseEvent<HTMLElement>) => {
    const target = (event.target as HTMLElement).closest("a, button");
    if (!target) return;
    keepScroll.current = target instanceof HTMLAnchorElement && target.hash !== "";
    setSheetOpen(false);
  };

  const list = (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-2.5 [scrollbar-width:none]">{children}</div>
      {footer && <div className="grid gap-px px-2.5 pb-2.5">{footer}</div>}
    </>
  );

  return (
    <>
      <div data-testid="collection-bar" className={cn("mb-5 flex", !collapsed && "xl:hidden")}>
        <button
          type="button"
          aria-haspopup={wide ? undefined : "dialog"}
          aria-expanded={wide ? false : open}
          onClick={() => {
            keepScroll.current = false;
            if (wide) setCollapsed(false);
            else setSheetOpen(true);
          }}
          className="flex h-9 max-w-full min-w-0 items-center gap-2 rounded-lg bg-surface-1 px-3 text-[13px] transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Icon name="panel" className="shrink-0 text-[var(--faint)]" />
          <span className="font-medium">{title}</span>
          {summary && <span className="min-w-0 truncate text-muted-foreground">{summary}</span>}
          <span className="sr-only">{wide ? t("expandPanel") : t("open")}</span>
        </button>
      </div>

      {wide && !collapsed && (
        <aside
          aria-label={title}
          data-testid="collection-panel"
          className="sticky top-[94px] flex max-h-[calc(100dvh-104px)] flex-col self-start rounded-xl bg-[var(--panel)] max-xl:hidden"
        >
          <div className="flex items-center gap-2 py-1.5 pe-1.5 ps-5">
            <h2 className="flex-1 truncate text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">{title}</h2>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              title={t("collapse")}
              aria-label={t("collapsePanel", { title })}
              onClick={() => setCollapsed(true)}
              className="size-[30px] text-[var(--faint)]"
            >
              <Icon name="panel" />
            </Button>
          </div>
          {list}
        </aside>
      )}

      {!wide && (
        <DialogPrimitive.Root open={open} onOpenChange={setSheetOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-[rgb(13_14_11/0.55)] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
            <DialogPrimitive.Popup
              data-testid="collection-sheet"
              finalFocus={() => !keepScroll.current}
              className={cn(
                "dh-shell fixed z-50 flex flex-col bg-[var(--panel)] text-foreground outline-none",
                // A bottom sheet on phones, a side sheet on tablets.
                "inset-x-2 bottom-2 max-h-[80dvh] rounded-[14px] sm:inset-x-auto sm:top-2.5 sm:end-2.5 sm:bottom-2.5 sm:max-h-none sm:w-[320px]",
                "transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                "data-[ending-style]:translate-y-6 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-6 data-[starting-style]:opacity-0",
                "sm:data-[ending-style]:translate-x-6 rtl:sm:data-[ending-style]:-translate-x-6 sm:data-[ending-style]:translate-y-0 sm:data-[starting-style]:translate-x-6 rtl:sm:data-[starting-style]:-translate-x-6 sm:data-[starting-style]:translate-y-0",
              )}
            >
              <div className="flex items-center gap-2 py-2 pe-2 ps-5">
                <DialogPrimitive.Title className="flex-1 truncate text-[11px] font-semibold tracking-[0.05em] text-[var(--faint)] uppercase">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Close
                  aria-label={t("close")}
                  className="inline-grid size-[30px] place-items-center rounded-md text-[var(--faint)] transition-colors hover:bg-surface-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Icon name="close" />
                </DialogPrimitive.Close>
              </div>
              <div onClick={onPick} className="flex min-h-0 flex-1 flex-col">
                {list}
              </div>
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )}
    </>
  );
}
