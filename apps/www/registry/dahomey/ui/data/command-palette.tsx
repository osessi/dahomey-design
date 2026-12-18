/*
 * Command palette: ⌘K opens it, typing narrows every command of the app, Entrée runs one.
 *
 * Commands come in groups; recent ones come first while the search is empty. A command can
 * open a nested page (« Changer l'étape › Gagné »): Backspace in an empty search or Échap goes
 * back one page, a second Échap closes. A page can compute its items from the query (a
 * search over records), the others are filtered by cmdk, accents and typos tolerated.
 * Commands with a `shortcut` show it and, unless `bindShortcuts` is off, answer to it while
 * the palette is closed, sequences such as « g c » included.
 *
 * Built on cmdk (MIT) inside a Base UI dialog.
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Command } from "cmdk";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon, Keys, OPTION, useControllableState } from "./data-ui";
import { type Binding, useHotkeys } from "./hotkeys";

export type PaletteItem = {
  id: string;
  label: string;
  /** Heading the item is listed under. */
  group?: string;
  icon?: React.ReactNode;
  /** Muted text after the label (an e-mail, a count). */
  hint?: string;
  /** Extra words that find this item. */
  keywords?: string[];
  /** « mod+e », « g c »: shown, and bound unless `bindShortcuts` is false. */
  shortcut?: string;
  /** Opens the page with this id instead of running. */
  page?: string;
  run?: () => void;
  /** Keep the palette open after running. */
  keepOpen?: boolean;
  disabled?: boolean;
};

export type PalettePage = {
  id: string;
  title: string;
  placeholder?: string;
  /** Static items (filtered by the palette) or a function of the query (not filtered again). */
  items: PaletteItem[] | ((query: string) => PaletteItem[]);
};

export type CommandPaletteProps = {
  items: PaletteItem[];
  pages?: PalettePage[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shortcut that toggles the palette. Default « mod+k »; false for none. */
  hotkey?: string | false;
  /** Listen for shortcuts inside this element only (a demo, a panel). Default: the window. */
  scope?: React.RefObject<HTMLElement | null>;
  /** Bind each item's shortcut while the palette is closed. Default true. */
  bindShortcuts?: boolean;
  /** Remember recently run items. A storage key keeps them across visits. Default: on, in memory. */
  recent?: boolean | { storageKey?: string; max?: number };
  placeholder?: string;
  /** Accessible name. */
  label?: string;
  locale?: "fr" | "en";
  /** Mount the dialog inside this element instead of the body (keeps it in a scoped demo). */
  container?: React.RefObject<HTMLElement | null>;
};

const T = {
  fr: {
    label: "Palette de commandes",
    placeholder: "Rechercher une commande…",
    recent: "Récents",
    empty: "Aucune commande ne correspond.",
    navigate: "naviguer",
    run: "valider",
    back: "retour",
    close: "fermer",
    backTo: (p: string) => `Revenir avant ${p}`,
    then: "puis",
  },
  en: {
    label: "Command palette",
    placeholder: "Search for a command…",
    recent: "Recent",
    empty: "No matching command.",
    navigate: "navigate",
    run: "select",
    back: "back",
    close: "close",
    backTo: (p: string) => `Back from ${p}`,
    then: "then",
  },
};

function readRecent(key?: string): string[] {
  if (!key || typeof localStorage === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

const GROUP_CLS =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-[0.05em] [&_[cmdk-group-heading]]:text-[var(--faint,var(--muted-foreground))] [&_[cmdk-group-heading]]:uppercase";

export function CommandPalette({
  items,
  pages = [],
  open,
  defaultOpen = false,
  onOpenChange,
  hotkey = "mod+k",
  scope,
  bindShortcuts = true,
  recent = true,
  placeholder,
  label,
  locale = "fr",
  container,
}: CommandPaletteProps) {
  const t = T[locale];
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const [stack, setStack] = React.useState<string[]>([]);
  const [query, setQuery] = React.useState("");
  const recentCfg = recent === false ? null : recent === true ? {} : recent;
  const max = recentCfg?.max ?? 5;
  // Read once: the list only shows inside the dialog, never in the server HTML.
  const [recentIds, setRecentIds] = React.useState<string[]>(() => readRecent(recentCfg?.storageKey));
  const inputRef = React.useRef<HTMLInputElement>(null);

  const current = stack.length ? pages.find((p) => p.id === stack[stack.length - 1]) : undefined;

  const staticItems = [...items, ...pages.flatMap((p) => (Array.isArray(p.items) ? p.items : []))];

  const remember = (id: string) => {
    if (!recentCfg) return;
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, max);
      if (recentCfg.storageKey) {
        try {
          localStorage.setItem(recentCfg.storageKey, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  };

  const reset = () => {
    setStack([]);
    setQuery("");
  };

  const runItem = (item: PaletteItem) => {
    if (item.disabled) return;
    if (item.page) {
      setStack((s) => [...s, item.page!]);
      setQuery("");
      return;
    }
    remember(item.id);
    if (item.keepOpen) {
      item.run?.();
      return;
    }
    setOpen(false);
    // Run once the dialog has handed focus back, so a command can move focus itself.
    setTimeout(() => item.run?.(), 0);
  };

  const back = () => {
    setStack((s) => s.slice(0, -1));
    setQuery("");
  };

  const bindings: Binding[] = [];
  if (hotkey) bindings.push({ keys: hotkey, run: () => setOpen(!isOpen), allowInInput: true });
  if (bindShortcuts && !isOpen) {
    for (const item of staticItems) {
      if (!item.shortcut || item.disabled) continue;
      bindings.push({
        keys: item.shortcut,
        run: () => {
          if (item.page) {
            // A page shortcut opens the palette on that page.
            setStack([item.page]);
            setQuery("");
            setOpen(true);
          } else runItem({ ...item, keepOpen: true });
        },
      });
    }
  }
  useHotkeys(bindings, { target: scope });

  /* items of the current page, grouped in order of first appearance */
  const pageItems = current ? (typeof current.items === "function" ? current.items(query) : current.items) : items;
  const computed = !!current && typeof current.items === "function";
  const groupMap = new Map<string, PaletteItem[]>();
  for (const item of pageItems) {
    const g = item.group ?? "";
    if (!groupMap.has(g)) groupMap.set(g, []);
    groupMap.get(g)!.push(item);
  }
  const groups = [...groupMap];
  const recentItems = !current && query === "" ? recentIds.map((id) => staticItems.find((i) => i.id === id)).filter((i): i is PaletteItem => !!i && !i.page) : [];

  const renderItem = (item: PaletteItem, prefix = "") => (
    <Command.Item
      key={`${prefix}${item.id}`}
      value={`${prefix}${item.id}`}
      keywords={[item.label, ...(item.keywords ?? []), item.hint ?? ""]}
      disabled={item.disabled}
      onSelect={() => runItem(item)}
      className={cn(OPTION, "h-10 gap-2.5 rounded-lg px-2.5")}
    >
      <span aria-hidden="true" className="grid size-6 shrink-0 place-content-center rounded-md bg-surface-2 text-muted-foreground [&_svg]:size-3.5">
        {item.icon ?? <Icon.arrowRight />}
      </span>
      <span className="min-w-0 truncate">{item.label}</span>
      {item.hint && <span className="min-w-0 truncate text-[12px] text-muted-foreground">{item.hint}</span>}
      <span className="ml-auto flex shrink-0 items-center gap-2">
        {item.shortcut && <Keys keys={item.shortcut} then={t.then} />}
        {item.page && <Icon.chevronRight className="size-3.5 text-muted-foreground" />}
      </span>
    </Command.Item>
  );

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(next, details) => {
        if (!next && details.reason === "escape-key" && stack.length) {
          details.cancel();
          back();
          return;
        }
        setOpen(next);
        if (!next) setTimeout(reset, 150);
      }}
    >
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Dialog.Popup
          initialFocus={inputRef}
          aria-label={label ?? t.label}
          className="fixed top-[min(14vh,120px)] left-1/2 z-50 w-[min(640px,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)] ring-1 ring-border outline-none transition-[opacity,scale,translate] duration-200 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:-translate-y-[calc(0%+6px)] data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none"
          data-slot="command-palette"
        >
          <Command label={label ?? t.label} loop shouldFilter={!computed} className={GROUP_CLS}>
            <div className="flex items-center gap-2 px-4 shadow-[inset_0_-1px_0_var(--border)]">
              {current ? (
                <button
                  type="button"
                  onClick={back}
                  aria-label={t.backTo(current.title)}
                  className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-surface-2 pr-2 pl-1 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <Icon.chevronLeft className="size-3.5" />
                  {current.title}
                </button>
              ) : (
                <Icon.search className="shrink-0 text-muted-foreground" />
              )}
              <Command.Input
                ref={inputRef}
                value={query}
                onValueChange={setQuery}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && query === "" && stack.length) {
                    e.preventDefault();
                    back();
                  }
                }}
                placeholder={current?.placeholder ?? placeholder ?? t.placeholder}
                className="h-13 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
              />
              {hotkey && <Keys keys="esc" className="max-sm:hidden" />}
            </div>
            <Command.List className="max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin] [&_[cmdk-list-sizer]]:grid [&_[cmdk-list-sizer]]:gap-px">
              <Command.Empty className="px-3 py-10 text-center text-[13px] text-muted-foreground">{t.empty}</Command.Empty>
              {recentItems.length > 0 && <Command.Group heading={t.recent}>{recentItems.map((i) => renderItem(i, "recent:"))}</Command.Group>}
              {groups.map(([group, list]) =>
                group ? (
                  <Command.Group key={group} heading={group}>
                    {list.map((i) => renderItem(i))}
                  </Command.Group>
                ) : (
                  <React.Fragment key="__">{list.map((i) => renderItem(i))}</React.Fragment>
                ),
              )}
            </Command.List>
            <div className="flex items-center gap-4 px-4 py-2.5 text-[11px] text-muted-foreground shadow-[inset_0_1px_0_var(--border)] max-sm:hidden">
              <span className="flex items-center gap-1.5">
                <Keys keys="up" />
                <Keys keys="down" />
                {t.navigate}
              </span>
              <span className="flex items-center gap-1.5">
                <Keys keys="enter" />
                {t.run}
              </span>
              {stack.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Keys keys="backspace" />
                  {t.back}
                </span>
              )}
              <span className="ml-auto flex items-center gap-1.5">
                <Keys keys="esc" />
                {stack.length ? t.back : t.close}
              </span>
            </div>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
