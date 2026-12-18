"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";
import { fold, formatBytes } from "@/components/dahomey/refined/screens-core";

export type MediaKind = "image" | "video" | "document";
export type MediaItem = { id: string; name: string; kind: MediaKind; src?: string; alt?: string; size: number; width?: number; height?: number; added?: string };
export type MediaUpload = { id: string; name: string; progress: number; error?: string };

const TEXT = {
  fr: {
    library: "Médiathèque",
    kind: "Filtrer par type",
    all: "Tout",
    image: "Images",
    video: "Vidéos",
    document: "Documents",
    search: "Chercher un fichier",
    drop: "Dépose des fichiers ici ou",
    browse: "parcours",
    dropping: "Lâche pour envoyer",
    selected: (n: number) => (n === 1 ? "1 sélectionné" : `${n} sélectionnés`),
    insert: "Insérer",
    clear: "Tout désélectionner",
    alt: "Texte alternatif",
    altMissing: "Décris l'image pour qui ne la voit pas.",
    size: "Poids",
    dims: "Dimensions",
    added: "Ajouté",
    none: "Aucun fichier ne correspond.",
    uploading: "Envoi",
    grid: "Fichiers. Flèches pour parcourir, Espace pour sélectionner.",
  },
  en: {
    library: "Media library",
    kind: "Filter by kind",
    all: "All",
    image: "Images",
    video: "Videos",
    document: "Documents",
    search: "Search a file",
    drop: "Drop files here or",
    browse: "browse",
    dropping: "Release to upload",
    selected: (n: number) => `${n} selected`,
    insert: "Insert",
    clear: "Clear selection",
    alt: "Alt text",
    altMissing: "Describe the image for those who cannot see it.",
    size: "Size",
    dims: "Dimensions",
    added: "Added",
    none: "No file matches.",
    uploading: "Uploading",
    grid: "Files. Arrows to move, Space to select.",
  },
};

/**
 * A media library for an editor or a back office: filters by kind, a search, a drop zone that
 * hands you the files, the uploads in progress, and a grid of tiles to pick from. The grid is a
 * multi-select listbox (arrows move, Space selects, Enter opens the details); the details panel
 * shows the file and asks for its alt text when it is an image. « Insert » hands back the chosen
 * ids. Uploading itself is yours: pass `uploads` with their progress.
 */
export function MediaLibrary({
  items,
  uploads = [],
  onUpload,
  onInsert,
  onAltChange,
  multiple = true,
  locale = "fr",
  className,
}: {
  items: MediaItem[];
  uploads?: MediaUpload[];
  onUpload?: (files: File[]) => void;
  onInsert?: (ids: string[]) => void;
  onAltChange?: (id: string, alt: string) => void;
  multiple?: boolean;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const [kind, setKind] = React.useState<"all" | MediaKind>("all");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [active, setActive] = React.useState<string | null>(items[0]?.id ?? null);
  const [dragging, setDragging] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const tiles = React.useRef(new Map<string, HTMLLIElement>());

  const shown = items.filter((m) => (kind === "all" || m.kind === kind) && (!query.trim() || fold(m.name).includes(fold(query.trim()))));
  const current = items.find((m) => m.id === active) ?? null;
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : multiple ? [...s, id] : [id]));

  const focusTile = (id: string) => {
    setActive(id);
    tiles.current.get(id)?.focus();
  };

  const onKey = (e: React.KeyboardEvent, index: number) => {
    const cols = Math.max(1, shown.filter((m) => tiles.current.get(m.id)?.offsetTop === tiles.current.get(shown[0].id)?.offsetTop).length);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index + 1;
    else if (e.key === "ArrowLeft") next = index - 1;
    else if (e.key === "ArrowDown") next = index + cols;
    else if (e.key === "ArrowUp") next = index - cols;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = shown.length - 1;
    else if (e.key === " ") {
      e.preventDefault();
      toggle(shown[index].id);
      return;
    } else if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById(`${uid}-details`)?.focus();
      return;
    }
    if (next === null) return;
    e.preventDefault();
    const target = shown[Math.max(0, Math.min(shown.length - 1, next))];
    if (target) focusTile(target.id);
  };

  const kinds = ["all", "image", "video", "document"] as const;

  return (
    <section aria-label={t.library} className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="flex flex-wrap items-center gap-2 border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-2.5">
        <div role="group" aria-label={t.kind} className="flex gap-0.5 rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                "h-7 rounded-md px-2.5 text-[12.5px]",
                FOCUS,
                kind === k
                  ? "bg-[var(--surface-1,var(--card))] font-medium shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t[k]}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label={t.search}
          placeholder={t.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-8 min-w-[140px] flex-1 rounded-lg bg-[var(--surface-2,var(--muted))] px-3 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <div className="grid @[760px]:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 p-3">
          {onUpload ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const files = [...e.dataTransfer.files];
                if (files.length) onUpload(files);
              }}
              className={cn(
                "flex min-h-14 items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 text-[13px] text-muted-foreground transition-colors motion-reduce:transition-none",
                dragging ? "border-primary bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] text-foreground" : "border-[color-mix(in_srgb,var(--foreground)_18%,transparent)]",
              )}
            >
              {dragging ? (
                t.dropping
              ) : (
                <>
                  {t.drop}
                  <button type="button" onClick={() => fileRef.current?.click()} className={cn("rounded font-medium text-foreground underline underline-offset-4", FOCUS)}>
                    {t.browse}
                  </button>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                multiple
                hidden
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  if (files.length) onUpload(files);
                  e.target.value = "";
                }}
              />
            </div>
          ) : null}

          {uploads.length ? (
            <ul aria-label={t.uploading} className="mt-2 grid gap-1">
              {uploads.map((u) => (
                <li key={u.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-md bg-[var(--surface-2,var(--muted))] px-2.5 py-1.5">
                  <span className="truncate text-[12.5px]">{u.name}</span>
                  <span className={cn("font-mono text-[11px] tabular-nums", u.error ? "text-destructive" : "text-muted-foreground")}>
                    {u.error ?? `${Math.round(u.progress * 100)} %`}
                  </span>
                  <span
                    role="progressbar"
                    aria-label={u.name}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(u.progress * 100)}
                    className="col-span-2 h-[3px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]"
                  >
                    <span className={cn("block h-full", u.error ? "bg-destructive" : "bg-primary")} style={{ width: `${u.progress * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {shown.length ? (
            <ul role="listbox" aria-multiselectable={multiple || undefined} aria-label={t.grid} className="mt-3 grid grid-cols-2 gap-2 @[420px]:grid-cols-3 @[640px]:grid-cols-4">
              {shown.map((m, i) => {
                const on = selected.includes(m.id);
                return (
                  <li
                    key={m.id}
                    ref={(el) => {
                      if (el) tiles.current.set(m.id, el);
                      else tiles.current.delete(m.id);
                    }}
                    role="option"
                    aria-selected={on}
                    tabIndex={(active ?? shown[0].id) === m.id || (!shown.some((x) => x.id === active) && i === 0) ? 0 : -1}
                    onClick={() => {
                      setActive(m.id);
                      toggle(m.id);
                    }}
                    onFocus={() => setActive(m.id)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={cn(
                      "group/tile relative cursor-pointer overflow-hidden rounded-lg bg-[var(--surface-2,var(--muted))] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-1,var(--card))]",
                      on && "shadow-[0_0_0_2px_var(--primary)]",
                    )}
                  >
                    <span className="block aspect-[4/3]">
                      {m.kind === "image" && m.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
                      ) : (
                        <span className="grid size-full place-items-center font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                          {m.kind === "video" ? "▶ " : ""}
                          {m.name.split(".").pop()}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5 px-2 py-1.5">
                      <span className="min-w-0 flex-1 truncate text-[11.5px]">{m.name}</span>
                      {m.kind === "image" && !m.alt ? <span title={t.altMissing} className="size-1.5 shrink-0 rotate-45 bg-[var(--brand-2)]" /> : null}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-[5px] transition-opacity motion-reduce:transition-none",
                        on
                          ? "bg-primary text-primary-foreground opacity-100"
                          : "bg-[rgb(13_14_11/0.55)] text-transparent opacity-0 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100",
                      )}
                    >
                      <svg viewBox="0 0 16 16" className="size-3">
                        <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-6 text-center text-[13px] text-muted-foreground">{t.none}</p>
          )}
        </div>

        <aside
          id={`${uid}-details`}
          tabIndex={-1}
          aria-label={current?.name}
          className="border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-3 outline-none @[760px]:border-t-0 @[760px]:border-l"
        >
          {current ? (
            <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-x-4 gap-y-3 @[760px]:grid-cols-1">
              <div className="row-span-3 self-start overflow-hidden rounded-lg bg-[var(--surface-2,var(--muted))] @[760px]:row-span-1">
                {current.kind === "image" && current.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={current.src} alt={current.alt ?? ""} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <span className="grid aspect-[4/3] place-items-center font-mono text-[12px] text-muted-foreground uppercase">{current.name.split(".").pop()}</span>
                )}
              </div>
              <p className="truncate text-[13.5px] font-semibold">{current.name}</p>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[12px]">
                <dt className="text-muted-foreground">{t.size}</dt>
                <dd className="font-mono tabular-nums">{formatBytes(current.size, locale)}</dd>
                {current.width && current.height ? (
                  <>
                    <dt className="text-muted-foreground">{t.dims}</dt>
                    <dd className="font-mono tabular-nums">
                      {current.width} × {current.height}
                    </dd>
                  </>
                ) : null}
                {current.added ? (
                  <>
                    <dt className="text-muted-foreground">{t.added}</dt>
                    <dd>{current.added}</dd>
                  </>
                ) : null}
              </dl>
              {current.kind === "image" ? (
                <label className="col-span-2 grid gap-1 text-[12px] font-medium @[760px]:col-span-1">
                  {t.alt}
                  <textarea
                    rows={3}
                    value={current.alt ?? ""}
                    onChange={(e) => onAltChange?.(current.id, e.target.value)}
                    aria-describedby={!current.alt ? `${uid}-alt` : undefined}
                    className="resize-none rounded-lg bg-[var(--surface-2,var(--muted))] px-2.5 py-2 text-[12.5px] font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {!current.alt ? (
                    <span id={`${uid}-alt`} className="flex items-center gap-1.5 font-normal text-muted-foreground">
                      <span aria-hidden="true" className="size-1.5 rotate-45 bg-[var(--brand-2)]" />
                      {t.altMissing}
                    </span>
                  ) : null}
                </label>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>

      {onInsert ? (
        <div className="flex items-center gap-3 border-t border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] px-3 py-2.5">
          <span aria-live="polite" className="text-[12.5px] text-muted-foreground">
            {t.selected(selected.length)}
          </span>
          {selected.length ? (
            <button type="button" onClick={() => setSelected([])} className={cn("rounded px-1.5 py-0.5 text-[12px] text-muted-foreground hover:text-foreground", FOCUS)}>
              {t.clear}
            </button>
          ) : null}
          <button
            type="button"
            disabled={!selected.length}
            onClick={() => onInsert(selected)}
            className={cn("ml-auto h-8 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-primary-foreground disabled:opacity-50", FOCUS)}
          >
            {t.insert}
          </button>
        </div>
      ) : null}
    </section>
  );
}
