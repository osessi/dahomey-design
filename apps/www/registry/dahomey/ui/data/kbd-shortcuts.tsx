/*
 * Keyboard shortcut sheet: every shortcut of the app in one panel, grouped, searchable,
 * written the platform's way (⌘ on a Mac, Ctrl elsewhere). « ? » opens it by default.
 * A side sheet on wide screens, a bottom sheet on phones; built on a Base UI dialog.
 */
"use client";

import { Dialog } from "@base-ui/react/dialog";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FIELD, Icon, Keys, useControllableState } from "./data-ui";
import { normalizeText } from "./filters";
import { useHotkeys } from "./hotkeys";

export type ShortcutItem = { keys: string; label: string };
export type ShortcutGroup = { title: string; items: ShortcutItem[] };

export type KbdShortcutsProps = {
  groups: ShortcutGroup[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Key that opens the sheet, outside text fields. Default « ? »; false for none. */
  hotkey?: string | false;
  scope?: React.RefObject<HTMLElement | null>;
  title?: string;
  locale?: "fr" | "en";
  container?: React.RefObject<HTMLElement | null>;
};

const T = {
  fr: { title: "Raccourcis clavier", search: "Chercher un raccourci…", none: "Aucun raccourci ne correspond.", close: "Fermer", then: "puis", count: (n: number) => `${n} raccourci${n > 1 ? "s" : ""}` },
  en: { title: "Keyboard shortcuts", search: "Search shortcuts…", none: "No matching shortcut.", close: "Close", then: "then", count: (n: number) => `${n} shortcut${n > 1 ? "s" : ""}` },
};

export function KbdShortcuts({ groups, open, defaultOpen = false, onOpenChange, hotkey = "?", scope, title, locale = "fr", container }: KbdShortcutsProps) {
  const t = T[locale];
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const [query, setQuery] = React.useState("");
  useHotkeys(hotkey ? [{ keys: hotkey, run: () => setOpen(true) }] : [], { target: scope, enabled: !!hotkey && !isOpen });

  const q = normalizeText(query);
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !q || normalizeText(`${i.label} ${i.keys} ${g.title}`).includes(q)) }))
    .filter((g) => g.items.length > 0);
  const total = groups.reduce((s, g) => s + g.items.length, 0);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setTimeout(() => setQuery(""), 200);
      }}
    >
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60" />
        <Dialog.Popup
          className={cn(
            "fixed z-50 flex flex-col bg-popover text-popover-foreground outline-none",
            "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl sm:inset-y-2 sm:right-2 sm:left-auto sm:max-h-none sm:w-[400px] sm:rounded-2xl",
            "shadow-[0_24px_64px_-24px_rgb(0_0_0/0.6)] ring-1 ring-border",
            "transition-[translate,opacity] duration-250 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:translate-y-full data-starting-style:translate-y-full sm:data-ending-style:translate-x-[calc(100%+1rem)] sm:data-ending-style:translate-y-0 sm:data-starting-style:translate-x-[calc(100%+1rem)] sm:data-starting-style:translate-y-0 motion-reduce:transition-none",
          )}
          data-slot="kbd-shortcuts"
        >
          <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
            <div>
              <Dialog.Title className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                <Icon.keyboard className="text-muted-foreground" />
                {title ?? t.title}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-[12px] text-muted-foreground">{t.count(total)}</Dialog.Description>
            </div>
            <Dialog.Close aria-label={t.close} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <Icon.close />
            </Dialog.Close>
          </div>
          <div className="relative px-5 pb-3">
            <Icon.search className="pointer-events-none absolute top-1/2 left-7.5 -translate-y-[calc(50%+6px)] text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.currentTarget.value)} placeholder={t.search} aria-label={t.search} className={cn(FIELD, "h-9 pl-8")} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-5 [scrollbar-width:thin]">
            {shown.length === 0 ? (
              <p className="px-2 py-8 text-center text-[13px] text-muted-foreground">{t.none}</p>
            ) : (
              shown.map((g) => (
                <section key={g.title} aria-label={g.title} className="mt-3 first:mt-1">
                  <h3 className="px-2 pb-1.5 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{g.title}</h3>
                  <dl className="grid gap-px">
                    {g.items.map((i) => (
                      <div key={`${i.keys}-${i.label}`} className="flex min-h-9 items-center justify-between gap-3 rounded-md px-2 hover:bg-surface-2">
                        <dt className="min-w-0 truncate text-[13px]">{i.label}</dt>
                        <dd className="shrink-0">
                          <Keys keys={i.keys} then={t.then} />
                          <span className="sr-only">{i.keys}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
