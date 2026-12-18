/*
 * Autocomplete: a text field that proposes values as you type, grouped, with the matching
 * part marked. Static items are filtered on the spot (accents and case ignored); give `load`
 * to fetch them instead, with a loading state and stale answers dropped.
 *
 * Built on Base UI Autocomplete: arrows move, Entrée picks, Échap closes then clears, and the
 * list is announced as a listbox. Original Dahomey code.
 */
"use client";

import { Autocomplete as Ac } from "@base-ui/react/autocomplete";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FIELD, Highlight, Icon, OPTION, POPUP } from "./data-ui";
import { normalizeText } from "./filters";

export type AutocompleteItem = {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  /** Items with the same group are listed under it. */
  group?: string;
};

export type AutocompleteProps = {
  /** Items filtered on the client. */
  items?: AutocompleteItem[];
  /** Fetches items for a query (debounced 150 ms). Replaces `items`. */
  load?: (query: string, signal: AbortSignal) => Promise<AutocompleteItem[]>;
  value?: string;
  defaultValue?: string;
  /** The text in the field. */
  onValueChange?: (text: string) => void;
  /** An item was picked. */
  onSelect?: (item: AutocompleteItem) => void;
  placeholder?: string;
  /** Accessible name. */
  label: string;
  /** Shown when nothing matches. */
  emptyText?: string;
  loadingText?: string;
  /** Most items listed. Default 50. */
  limit?: number;
  icon?: React.ReactNode;
  id?: string;
  className?: string;
};

type Group = { value: string; items: AutocompleteItem[] };

export function Autocomplete({
  items = [],
  load,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  placeholder,
  label,
  emptyText = "Aucun résultat",
  loadingText = "Recherche…",
  limit = 50,
  icon,
  id,
  className,
}: AutocompleteProps) {
  const [text, setText] = React.useState(value ?? defaultValue ?? "");
  const query = value ?? text;
  const [loaded, setLoaded] = React.useState<AutocompleteItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!load) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      load(query, ctrl.signal)
        .then((res) => {
          if (!ctrl.signal.aborted) setLoaded(res);
        })
        .catch(() => {})
        .finally(() => {
          if (!ctrl.signal.aborted) setLoading(false);
        });
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [load, query]);

  const filtered = React.useMemo(() => {
    if (load) return loaded.slice(0, limit);
    const q = normalizeText(query);
    if (!q) return items.slice(0, limit);
    return items.filter((i) => normalizeText(`${i.label} ${i.description ?? ""}`).includes(q)).slice(0, limit);
  }, [load, loaded, items, query, limit]);

  const grouped = React.useMemo<Group[] | null>(() => {
    if (!filtered.some((i) => i.group)) return null;
    const map = new Map<string, AutocompleteItem[]>();
    for (const i of filtered) {
      const g = i.group ?? "";
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(i);
    }
    return [...map].map(([g, list]) => ({ value: g, items: list }));
  }, [filtered]);

  const renderItem = (item: AutocompleteItem) => (
    <Ac.Item key={item.value} value={item} className={cn(OPTION, "h-auto min-h-8 py-1.5")}>
      {item.icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate">
          <Highlight text={item.label} query={query} />
        </span>
        {item.description && <span className="block truncate text-[12px] text-muted-foreground">{item.description}</span>}
      </span>
    </Ac.Item>
  );

  return (
    <Ac.Root
      items={(grouped ?? filtered) as AutocompleteItem[]}
      filteredItems={(grouped ?? filtered) as AutocompleteItem[]}
      value={query}
      onValueChange={(v, details) => {
        setText(v);
        onValueChange?.(v);
        if (details.reason === "item-press") {
          const picked = filtered.find((i) => i.label === v);
          if (picked) onSelect?.(picked);
        }
      }}
      itemToStringValue={(item: AutocompleteItem) => item.label}
      autoHighlight
    >
      <div className={cn("relative", className)} data-slot="autocomplete">
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground">
          {icon ?? <Icon.search />}
        </span>
        <Ac.Input id={id} aria-label={label} placeholder={placeholder} className={cn(FIELD, "h-9 pl-8")} />
        {loading && <span aria-hidden="true" className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground motion-reduce:animate-none" />}
      </div>
      <Ac.Portal>
        <Ac.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
          <Ac.Popup className={cn(POPUP, "max-h-[min(340px,var(--available-height))] w-(--anchor-width) min-w-56 overflow-y-auto p-1 [scrollbar-width:thin]")}>
            <Ac.Status className="sr-only">{loading ? loadingText : undefined}</Ac.Status>
            <Ac.Empty className="px-3 py-5 text-center text-[13px] text-muted-foreground empty:hidden">{loading ? loadingText : emptyText}</Ac.Empty>
            <Ac.List>
              {grouped
                ? (group: Group) => (
                    <Ac.Group key={group.value} items={group.items}>
                      <Ac.GroupLabel className="px-2 pt-2 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{group.value}</Ac.GroupLabel>
                      <Ac.Collection>{(item: AutocompleteItem) => renderItem(item)}</Ac.Collection>
                    </Ac.Group>
                  )
                : (item: AutocompleteItem) => renderItem(item)}
            </Ac.List>
          </Ac.Popup>
        </Ac.Positioner>
      </Ac.Portal>
    </Ac.Root>
  );
}
