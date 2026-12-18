"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

export type Reaction = { emoji: string; count: number; mine?: boolean; /** Who reacted, for the tooltip. */ people?: string[] };
export type EmojiEntry = { emoji: string; name: string; keywords?: string };

/** A short set, named in French for search. */
export const EMOJI_SET: { id: string; label: string; items: EmojiEntry[] }[] = [
  {
    id: "faces",
    label: "Visages",
    items: [
      { emoji: "😀", name: "sourire", keywords: "content joie" },
      { emoji: "😄", name: "rire", keywords: "joie heureux" },
      { emoji: "😂", name: "larmes de rire", keywords: "mdr drôle" },
      { emoji: "🙂", name: "léger sourire" },
      { emoji: "😉", name: "clin d'œil" },
      { emoji: "😍", name: "yeux en cœur", keywords: "amour adore" },
      { emoji: "🤩", name: "étoiles dans les yeux", keywords: "wow génial" },
      { emoji: "🤔", name: "réfléchit", keywords: "hmm question" },
      { emoji: "😮", name: "bouche bée", keywords: "surpris" },
      { emoji: "😅", name: "sueur", keywords: "ouf gêne" },
      { emoji: "😴", name: "dort", keywords: "fatigue" },
      { emoji: "😢", name: "larme", keywords: "triste" },
      { emoji: "😡", name: "colère", keywords: "fâché" },
      { emoji: "🥳", name: "fête", keywords: "bravo anniversaire" },
      { emoji: "😎", name: "lunettes de soleil", keywords: "cool" },
      { emoji: "🫡", name: "salut", keywords: "reçu compris" },
    ],
  },
  {
    id: "hands",
    label: "Gestes",
    items: [
      { emoji: "👍", name: "pouce levé", keywords: "ok oui d'accord" },
      { emoji: "👎", name: "pouce baissé", keywords: "non" },
      { emoji: "👏", name: "applaudit", keywords: "bravo" },
      { emoji: "🙌", name: "mains levées", keywords: "hourra" },
      { emoji: "🙏", name: "mains jointes", keywords: "merci s'il te plaît" },
      { emoji: "👋", name: "salue", keywords: "bonjour au revoir" },
      { emoji: "✌️", name: "victoire", keywords: "paix" },
      { emoji: "🤝", name: "poignée de main", keywords: "accord" },
      { emoji: "💪", name: "biceps", keywords: "force courage" },
      { emoji: "👀", name: "yeux", keywords: "regarde vu" },
      { emoji: "🫶", name: "cœur avec les mains", keywords: "amour merci" },
      { emoji: "✍️", name: "écrit", keywords: "note" },
    ],
  },
  {
    id: "objects",
    label: "Objets",
    items: [
      { emoji: "🎉", name: "cotillons", keywords: "fête bravo" },
      { emoji: "🚀", name: "fusée", keywords: "lancement vite" },
      { emoji: "🔥", name: "feu", keywords: "top génial" },
      { emoji: "💡", name: "ampoule", keywords: "idée" },
      { emoji: "📌", name: "punaise", keywords: "épinglé" },
      { emoji: "📎", name: "trombone", keywords: "pièce jointe" },
      { emoji: "📅", name: "calendrier", keywords: "date" },
      { emoji: "☕", name: "café", keywords: "pause" },
      { emoji: "🏆", name: "trophée", keywords: "victoire gagné" },
      { emoji: "🎯", name: "cible", keywords: "objectif" },
      { emoji: "🔔", name: "cloche", keywords: "rappel" },
      { emoji: "🧭", name: "boussole", keywords: "direction" },
    ],
  },
  {
    id: "symbols",
    label: "Symboles",
    items: [
      { emoji: "❤️", name: "cœur", keywords: "amour" },
      { emoji: "✅", name: "coche", keywords: "fait validé oui" },
      { emoji: "❌", name: "croix", keywords: "non refusé" },
      { emoji: "⚠️", name: "attention", keywords: "alerte" },
      { emoji: "❓", name: "question" },
      { emoji: "❗", name: "exclamation", keywords: "important" },
      { emoji: "💯", name: "cent", keywords: "parfait" },
      { emoji: "⭐", name: "étoile", keywords: "favori" },
      { emoji: "➕", name: "plus", keywords: "ajouter" },
      { emoji: "🔁", name: "répéter", keywords: "encore" },
      { emoji: "⏳", name: "sablier", keywords: "attente en cours" },
      { emoji: "🆗", name: "ok" },
    ],
  },
];

/** The emojis whose name or keywords hold every word of the query (accents ignored). */
export function searchEmoji(query: string, set = EMOJI_SET): EmojiEntry[] {
  const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const words = fold(query).split(/\s+/).filter(Boolean);
  const all = set.flatMap((c) => c.items);
  if (!words.length) return all;
  return all.filter((e) => {
    const hay = fold(`${e.name} ${e.keywords ?? ""}`);
    return words.every((w) => hay.includes(w));
  });
}

/** The reactions after toggling one: add yours, remove yours, or start a new one. */
export function toggleReaction(list: Reaction[], emoji: string, me = "Toi"): Reaction[] {
  const found = list.find((r) => r.emoji === emoji);
  if (!found) return [...list, { emoji, count: 1, mine: true, people: [me] }];
  return list
    .map((r) => (r.emoji !== emoji ? r : r.mine ? { ...r, count: r.count - 1, mine: false, people: r.people?.filter((p) => p !== me) } : { ...r, count: r.count + 1, mine: true, people: [...(r.people ?? []), me] }))
    .filter((r) => r.count > 0);
}

const peopleText = (people: string[] | undefined, count: number) => {
  if (!people?.length) return `${count} réaction${count > 1 ? "s" : ""}`;
  if (people.length <= 3) return people.join(", ").replace(/, ([^,]*)$/, " et $1");
  return `${people.slice(0, 2).join(", ")} et ${count - 2} autres`;
};

/**
 * Reactions under a message: one pill per emoji with its count (yours is marked and toggles
 * on click; the names show on hover), and a button that opens a small picker: search in
 * French, four groups, recent ones on top. In the picker the arrows move through the grid,
 * Enter picks, Escape closes and gives focus back.
 */
export function EmojiReactions({
  value,
  defaultValue = [],
  onValueChange,
  me = "Toi",
  addLabel = "Ajouter une réaction",
  searchLabel = "Chercher un emoji",
  emptyLabel = "Aucun emoji ne correspond.",
  recentLabel = "Récents",
  columns = 8,
  className,
}: {
  value?: Reaction[];
  defaultValue?: Reaction[];
  onValueChange?: (next: Reaction[]) => void;
  /** Your name in the list of who reacted. */
  me?: string;
  addLabel?: string;
  searchLabel?: string;
  emptyLabel?: string;
  recentLabel?: string;
  columns?: number;
  className?: string;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const list = value ?? inner;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [recent, setRecent] = React.useState<string[]>(["👍", "🎉", "🙏", "👀"]);
  const [cursor, setCursor] = React.useState(0);
  const [popped, setPopped] = React.useState<string | null>(null);
  const root = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const search = React.useRef<HTMLInputElement>(null);
  const cells = React.useRef<(HTMLButtonElement | null)[]>([]);
  const ids = React.useId();

  const toggle = (emoji: string) => {
    const next = toggleReaction(list, emoji, me);
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    setPopped(emoji);
    window.setTimeout(() => setPopped(null), 320);
  };

  const pick = (emoji: string) => {
    if (!list.find((r) => r.emoji === emoji && r.mine)) toggle(emoji);
    setRecent((r) => [emoji, ...r.filter((x) => x !== emoji)].slice(0, columns));
    close();
  };
  const close = () => {
    setOpen(false);
    setQuery("");
    trigger.current?.focus();
  };

  React.useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const results = query ? searchEmoji(query) : null;
  const groups = results ? [{ id: "results", label: `${results.length} résultat${results.length > 1 ? "s" : ""}`, items: results }] : [{ id: "recent", label: recentLabel, items: recent.map((e) => ({ emoji: e, name: searchEmoji("").find((x) => x.emoji === e)?.name ?? e })) }, ...EMOJI_SET];
  const flat = groups.flatMap((g) => g.items);

  const moveTo = (i: number) => {
    const n = Math.max(0, Math.min(flat.length - 1, i));
    setCursor(n);
    cells.current[n]?.focus();
  };
  const onGridKey = (e: React.KeyboardEvent, i: number) => {
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
    if (e.key in map) {
      e.preventDefault();
      if (e.key === "ArrowUp" && i < columns) return search.current?.focus();
      moveTo(i + map[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveTo(flat.length - 1);
    }
  };

  let k = -1;
  return (
    <div ref={root} className={cn("relative flex flex-wrap items-center gap-1.5", className)}>
      {list.map((r) => (
        <button
          key={r.emoji}
          type="button"
          aria-pressed={!!r.mine}
          title={peopleText(r.people, r.count)}
          onClick={() => toggle(r.emoji)}
          className={cn(
            "flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] transition-[background-color,box-shadow] hover:bg-[var(--surface-2,var(--muted))] aria-pressed:bg-[color-mix(in_oklab,var(--primary)_14%,transparent)] aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_55%,transparent)] motion-reduce:transition-none",
            FOCUS,
          )}
        >
          <span className={cn("inline-block leading-none", popped === r.emoji && "motion-safe:animate-[er-pop_.32s_cubic-bezier(.3,1.6,.5,1)]")}>
            {r.emoji}
          </span>
          <span className="font-mono text-[11.5px] tabular-nums">{r.count}</span>
          {r.people?.length ? <span className="sr-only">, {peopleText(r.people, r.count)}</span> : null}
        </button>
      ))}
      <style>{`@keyframes er-pop{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}`}</style>
      <button
        ref={trigger}
        type="button"
        aria-label={addLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${ids}-picker` : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn("grid h-7 w-8 place-items-center rounded-full text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
          <circle cx="9" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6.6 11.6c.6.9 1.4 1.4 2.4 1.4s1.8-.5 2.4-1.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="7" cy="8.4" r=".9" fill="currentColor" />
          <circle cx="11" cy="8.4" r=".9" fill="currentColor" />
          <path d="M16 2.5v4M14 4.5h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>

      {open ? (
        <div
          id={`${ids}-picker`}
          role="dialog"
          aria-label={addLabel}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          className="absolute top-full left-0 z-30 mt-2 w-[296px] rounded-xl bg-[var(--surface-1,var(--card))] p-2 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.55),inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)] motion-safe:animate-[er-in_.18s_ease-out]"
        >
          <style>{`@keyframes er-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}`}</style>
          <input
            ref={search}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                moveTo(0);
              } else if (e.key === "Enter" && flat[0]) {
                e.preventDefault();
                pick(flat[0].emoji);
              }
            }}
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="h-8 w-full rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
          />
          <div className="mt-2 max-h-[232px] overflow-y-auto pr-0.5">
            {flat.length === 0 ? <p className="px-1 py-3 text-[12.5px] text-muted-foreground">{emptyLabel}</p> : null}
            {groups.map((g) =>
              g.items.length ? (
                <div key={g.id} role="group" aria-label={g.label} className="mb-1.5">
                  <p aria-hidden="true" className="sticky top-0 bg-[var(--surface-1,var(--card))] px-1 py-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                    {g.label}
                  </p>
                  <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` }}>
                    {g.items.map((e) => {
                      k += 1;
                      const i = k;
                      return (
                        <button
                          key={`${g.id}-${e.emoji}`}
                          ref={(el) => {
                            cells.current[i] = el;
                          }}
                          type="button"
                          tabIndex={i === cursor ? 0 : -1}
                          aria-label={e.name}
                          title={e.name}
                          onClick={() => pick(e.emoji)}
                          onKeyDown={(ev) => onGridKey(ev, i)}
                          onFocus={() => setCursor(i)}
                          className="grid aspect-square place-items-center rounded-md text-[19px] leading-none outline-none hover:bg-[var(--surface-2,var(--muted))] focus-visible:bg-[var(--surface-2,var(--muted))] focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {e.emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null,
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
