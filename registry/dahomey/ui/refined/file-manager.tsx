"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { folderSize, formatBytes, gridMove, pathTo, type FileNode } from "@/components/dahomey/refined/kit-core";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";

const TEXT = {
  fr: {
    folders: "Dossiers",
    path: "Emplacement",
    search: "Chercher dans ce dossier",
    grid: "Grille",
    list: "Liste",
    view: "Affichage",
    empty: "Ce dossier est vide.",
    noMatch: "Aucun élément ne correspond.",
    items: (n: number) => `${n} élément${n > 1 ? "s" : ""}`,
    details: "Détails",
    kind: { folder: "Dossier", file: "Fichier" },
    size: "Taille",
    modified: "Modifié",
    by: "Par",
    pick: "Choisis un élément pour voir ses détails.",
    open: "Ouvrir",
    up: "Dossier parent",
    name: "Nom",
  },
  en: {
    folders: "Folders",
    path: "Location",
    search: "Search this folder",
    grid: "Grid",
    list: "List",
    view: "View",
    empty: "This folder is empty.",
    noMatch: "Nothing matches.",
    items: (n: number) => `${n} item${n > 1 ? "s" : ""}`,
    details: "Details",
    kind: { folder: "Folder", file: "File" },
    size: "Size",
    modified: "Modified",
    by: "By",
    pick: "Pick an item to see its details.",
    open: "Open",
    up: "Parent folder",
    name: "Name",
  },
};

const ext = (name: string) => (name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 4) : "");

function FolderGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" aria-hidden="true" className={className}>
      <path
        d="M2 6.5A2.5 2.5 0 0 1 4.5 4h10l3.5 4h17.5A2.5 2.5 0 0 1 38 10.5v16a2.5 2.5 0 0 1-2.5 2.5h-31A2.5 2.5 0 0 1 2 26.5z"
        fill="color-mix(in oklab, var(--primary) 22%, var(--surface-2, #e6e4dc))"
      />
      <path d="M2 11.5A2.5 2.5 0 0 1 4.5 9h31a2.5 2.5 0 0 1 2.5 2.5v15a2.5 2.5 0 0 1-2.5 2.5h-31A2.5 2.5 0 0 1 2 26.5z" fill="color-mix(in oklab, var(--primary) 38%, var(--surface-2, #e6e4dc))" />
    </svg>
  );
}

function FileGlyph({ name, className }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative inline-grid place-items-end", className)}>
      <svg viewBox="0 0 32 40" className="absolute inset-0 size-full">
        <path d="M5 2.5h15l8 8v26a1.5 1.5 0 0 1-1.5 1.5h-21A1.5 1.5 0 0 1 4 36.5v-32A2 2 0 0 1 5 2.5z" fill="var(--surface-1, #fff)" stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" />
        <path d="M20 2.5v6.5a1.5 1.5 0 0 0 1.5 1.5H28" fill="none" stroke="color-mix(in srgb, var(--foreground) 22%, transparent)" />
      </svg>
      <span className="relative mr-[14%] mb-[16%] font-mono text-[0.5em] leading-none font-semibold text-muted-foreground">{ext(name)}</span>
    </span>
  );
}

function Thumb({ node, size }: { node: FileNode; size: "lg" | "sm" }) {
  if (node.kind === "folder") return <FolderGlyph className={size === "lg" ? "h-12 w-14" : "h-4 w-5"} />;
  if (node.thumb)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={node.thumb} alt="" loading="lazy" className={cn("object-cover", size === "lg" ? "h-14 w-[72px] rounded-[4px]" : "h-4 w-5 rounded-[2px]")} />
    );
  return <FileGlyph name={node.name} className={size === "lg" ? "h-14 w-11 text-[20px]" : "h-[18px] w-[14px] text-[7px]"} />;
}

/** The folders of a tree, for the side panel: a real tree widget. */
function FolderTree({ root, current, onOpen, label }: { root: FileNode; current: string; onOpen: (id: string) => void; label: string }) {
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(pathTo(root, current).map((n) => n.id)));
  const [focus, setFocus] = React.useState(current);
  const refs = React.useRef(new Map<string, HTMLLIElement>());
  // A folder opened elsewhere (the list, the path) opens its branch here too: adjusted during render.
  const [shown, setShown] = React.useState(current);
  if (shown !== current) {
    setShown(current);
    setExpanded((e) => new Set([...e, ...pathTo(root, current).map((n) => n.id)]));
    setFocus(current);
  }

  const visible: { node: FileNode; depth: number; parent?: string }[] = [];
  const walk = (n: FileNode, depth: number, parent?: string) => {
    visible.push({ node: n, depth, parent });
    if (expanded.has(n.id)) for (const c of n.children ?? []) if (c.kind === "folder") walk(c, depth + 1, n.id);
  };
  walk(root, 0);

  const move = (id: string) => {
    setFocus(id);
    refs.current.get(id)?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const row = visible[i];
    const kids = (row.node.children ?? []).filter((c) => c.kind === "folder");
    const handled = true;
    switch (e.key) {
      case "ArrowDown":
        if (visible[i + 1]) move(visible[i + 1].node.id);
        break;
      case "ArrowUp":
        if (visible[i - 1]) move(visible[i - 1].node.id);
        break;
      case "ArrowRight":
        if (kids.length && !expanded.has(row.node.id)) setExpanded((s) => new Set(s).add(row.node.id));
        else if (kids.length) move(kids[0].id);
        break;
      case "ArrowLeft":
        if (expanded.has(row.node.id) && kids.length)
          setExpanded((s) => {
            const n = new Set(s);
            n.delete(row.node.id);
            return n;
          });
        else if (row.parent) move(row.parent);
        break;
      case "Home":
        move(visible[0].node.id);
        break;
      case "End":
        move(visible[visible.length - 1].node.id);
        break;
      case "Enter":
      case " ":
        onOpen(row.node.id);
        break;
      default:
        return;
    }
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <ul role="tree" aria-label={label} className="grid grid-cols-[minmax(0,1fr)] gap-px">
      {visible.map(({ node, depth }, i) => {
        const kids = (node.children ?? []).filter((c) => c.kind === "folder");
        const open = expanded.has(node.id);
        return (
          <li
            key={node.id}
            ref={(el) => {
              if (el) refs.current.set(node.id, el);
              else refs.current.delete(node.id);
            }}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={kids.length ? open : undefined}
            aria-selected={node.id === current}
            tabIndex={node.id === focus ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => {
              setFocus(node.id);
              onOpen(node.id);
            }}
            className={cn(
              "flex h-8 min-w-0 cursor-pointer items-center gap-1.5 overflow-hidden rounded-md pr-2 text-[13px] text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground aria-selected:bg-[var(--surface-2,var(--muted))] aria-selected:font-medium aria-selected:text-foreground",
              FOCUS,
            )}
            style={{ paddingLeft: 6 + depth * 14 }}
          >
            <span
              aria-hidden="true"
              onClick={(e) => {
                if (!kids.length) return;
                e.stopPropagation();
                setExpanded((s) => {
                  const n = new Set(s);
                  if (n.has(node.id)) n.delete(node.id);
                  else n.add(node.id);
                  return n;
                });
              }}
              className={cn("grid size-4 place-items-center", !kids.length && "invisible")}
            >
              <svg viewBox="0 0 16 16" className={cn("size-3 transition-transform motion-reduce:transition-none", open && "rotate-90")}>
                <path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <FolderGlyph className="h-3.5 w-4 shrink-0" />
            <span className="min-w-0 truncate">{node.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A file manager: the folder tree on the side (a tree widget with arrow keys), a toolbar with
 * the path, a search and the grid or list view, the folder's contents as one listbox (arrows
 * move in two dimensions in the grid, Enter opens, Backspace goes up), and a details panel for
 * the selected item (preview, kind, size, date, author). Data is a plain tree you pass in.
 */
export function FileManager({
  root,
  defaultFolder,
  defaultView = "grid",
  onOpenFile,
  locale = "fr",
  className,
}: {
  root: FileNode;
  defaultFolder?: string;
  defaultView?: "grid" | "list";
  onOpenFile?: (file: FileNode) => void;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const [folder, setFolder] = React.useState(defaultFolder ?? root.id);
  const [view, setView] = React.useState(defaultView);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const id = React.useId();

  const path = pathTo(root, folder);
  const here = path[path.length - 1] ?? root;
  const items = [...(here.children ?? [])]
    .filter((c) => !query || c.name.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name, tag) : a.kind === "folder" ? -1 : 1));
  const chosen = items.find((i) => i.id === selected) ?? null;

  const openFolder = (fid: string) => {
    setFolder(fid);
    setQuery("");
    setSelected(null);
    setActive(0);
  };
  const open = (node: FileNode) => (node.kind === "folder" ? openFolder(node.id) : onOpenFile?.(node));

  const columns = () => {
    const el = listRef.current;
    if (!el || view === "list") return 1;
    const opts = [...el.querySelectorAll<HTMLElement>("[role=option]")];
    if (opts.length < 2) return 1;
    const top = opts[0].offsetTop;
    const n = opts.findIndex((o) => o.offsetTop !== top);
    return n === -1 ? opts.length : n;
  };
  const focusAt = (i: number) => {
    setActive(i);
    setSelected(items[i]?.id ?? null);
    listRef.current?.querySelectorAll<HTMLElement>("[role=option]")[i]?.focus();
  };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      open(items[active]);
      return;
    }
    if ((e.key === "Backspace" || (e.altKey && e.key === "ArrowUp")) && path.length > 1) {
      e.preventDefault();
      openFolder(path[path.length - 2].id);
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>("[role=option]")?.focus());
      return;
    }
    const next = gridMove(active, e.key, columns(), items.length);
    if (next !== active || ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      focusAt(next);
    }
  };

  const bar = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]";

  // Laid out by the room it is given (container queries), not by the window.
  return (
    <div className={cn("@container", className)}>
      <div
        className={cn(
          "grid min-h-[420px] overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))] text-foreground @xl:grid-cols-[180px_minmax(0,1fr)] @4xl:grid-cols-[210px_minmax(0,1fr)_230px]",
          bar,
        )}
      >
        <aside className="hidden border-r border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] p-2 @xl:block">
          <p className="px-2 pt-1 pb-2 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">{t.folders}</p>
          <FolderTree root={root} current={folder} onOpen={openFolder} label={t.folders} />
        </aside>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] p-2.5">
            <nav aria-label={t.path} className="min-w-0 flex-1">
              <ol className="flex min-w-0 items-center gap-0.5 text-[13px]">
                {path.length > 2 ? (
                  // Deep paths keep the last two steps; the folder above them is one click away.
                  <li className="flex shrink-0 items-center">
                    <button
                      type="button"
                      aria-label={`${t.up} : ${path[path.length - 3].name}`}
                      onClick={() => openFolder(path[path.length - 3].id)}
                      className={cn("rounded px-1.5 py-0.5 text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
                    >
                      …
                    </button>
                  </li>
                ) : null}
                {path.map((n, i) => (
                  <li key={n.id} className={cn("flex min-w-0 items-center gap-0.5", i < path.length - 2 && "hidden", i === path.length - 1 ? "shrink" : "shrink-[2]")}>
                    {i > 0 && i >= path.length - 2 ? (
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3 shrink-0 text-muted-foreground">
                        <path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                    {i === path.length - 1 ? (
                      <span aria-current="location" className="truncate px-1.5 font-semibold">
                        {n.name}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openFolder(n.id)}
                        className={cn("truncate rounded px-1.5 py-0.5 text-muted-foreground hover:bg-[var(--surface-2,var(--muted))] hover:text-foreground", FOCUS)}
                      >
                        {n.name}
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
            <label htmlFor={`${id}-q`} className="sr-only">
              {t.search}
            </label>
            <input
              id={`${id}-q`}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder={t.search}
              className="h-8 w-full rounded-md bg-transparent px-2.5 text-[12.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[inset_0_0_0_1.5px_var(--ring)] @lg:w-48"
            />
            <div role="group" aria-label={t.view} className="flex rounded-md bg-[var(--surface-2,var(--muted))] p-0.5">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  aria-label={v === "grid" ? t.grid : t.list}
                  onClick={() => setView(v)}
                  className={cn(
                    "grid size-7 place-items-center rounded text-muted-foreground",
                    view === v && "bg-[var(--surface-1,var(--card))] text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12)]",
                    FOCUS,
                  )}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
                    {v === "grid" ? <path d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z" /> : <path d="M3 4h10M3 8h10M3 12h10" strokeLinecap="round" />}
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 p-2.5">
            {items.length === 0 ? (
              <p className="grid h-full min-h-40 place-items-center text-[13px] text-muted-foreground">{query ? t.noMatch : t.empty}</p>
            ) : (
              <>
                {view === "list" ? (
                  <div
                    aria-hidden="true"
                    className="grid grid-cols-[minmax(0,1fr)_90px] gap-3 px-2.5 pb-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase @lg:grid-cols-[minmax(0,1fr)_110px_90px]"
                  >
                    <span>{t.name}</span>
                    <span className="hidden @lg:block">{t.modified}</span>
                    <span className="text-right">{t.size}</span>
                  </div>
                ) : null}
                <div
                  ref={listRef}
                  role="listbox"
                  aria-label={here.name}
                  onKeyDown={onListKey}
                  className={cn(view === "grid" ? "grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-1.5" : "grid gap-px")}
                >
                  {items.map((n, i) => {
                    const isSel = n.id === selected;
                    return (
                      <div
                        key={n.id}
                        role="option"
                        aria-selected={isSel}
                        tabIndex={i === Math.min(active, items.length - 1) ? 0 : -1}
                        onClick={() => {
                          setActive(i);
                          setSelected(n.id);
                        }}
                        onDoubleClick={() => open(n)}
                        onFocus={() => setActive(i)}
                        className={cn(
                          "cursor-default rounded-lg text-[12.5px] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
                          view === "grid"
                            ? "grid justify-items-center gap-2 p-3 text-center"
                            : "grid grid-cols-[minmax(0,1fr)_90px] items-center gap-3 px-2.5 py-1.5 @lg:grid-cols-[minmax(0,1fr)_110px_90px]",
                          isSel ? "bg-[color-mix(in_oklab,var(--primary)_14%,transparent)]" : "hover:bg-[var(--surface-2,var(--muted))]",
                        )}
                      >
                        {view === "grid" ? (
                          <>
                            <span className="grid h-14 place-items-center">
                              <Thumb node={n} size="lg" />
                            </span>
                            <span className="line-clamp-2 w-full break-words">{n.name}</span>
                          </>
                        ) : (
                          <>
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Thumb node={n} size="sm" />
                              <span className="truncate">{n.name}</span>
                            </span>
                            <span className="hidden font-mono text-[11px] text-muted-foreground @lg:block">
                              {n.modified
                                ? new Date(n.modified).toLocaleDateString(tag, {
                                    day: "numeric",
                                    month: "short",
                                  })
                                : "—"}
                            </span>
                            <span className="text-right font-mono text-[11px] text-muted-foreground">{n.kind === "folder" ? t.items(n.children?.length ?? 0) : formatBytes(n.size ?? 0, locale)}</span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <p className="border-t border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] px-3 py-1.5 font-mono text-[10.5px] text-muted-foreground">
            {t.items(items.length)} · {formatBytes(folderSize(here), locale)}
          </p>
        </div>

        <aside aria-label={t.details} className="hidden border-l border-[color-mix(in_srgb,var(--foreground)_9%,transparent)] p-4 @4xl:block">
          {chosen ? (
            <div className="grid gap-3">
              <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-[var(--surface-2,var(--muted))]">
                {chosen.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={chosen.thumb} alt="" className="size-full object-cover" />
                ) : (
                  <Thumb node={chosen} size="lg" />
                )}
              </div>
              <p className="text-[13.5px] font-semibold break-words">{chosen.name}</p>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[12px]">
                <dt className="text-muted-foreground">{chosen.kind === "file" ? ext(chosen.name) || t.kind.file : t.kind.folder}</dt>
                <dd className="text-right font-mono">{chosen.kind === "folder" ? t.items(chosen.children?.length ?? 0) : ""}</dd>
                <dt className="text-muted-foreground">{t.size}</dt>
                <dd className="text-right font-mono">{formatBytes(folderSize(chosen), locale)}</dd>
                {chosen.modified ? (
                  <>
                    <dt className="text-muted-foreground">{t.modified}</dt>
                    <dd className="text-right font-mono">
                      {new Date(chosen.modified).toLocaleDateString(tag, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </dd>
                  </>
                ) : null}
                {chosen.by ? (
                  <>
                    <dt className="text-muted-foreground">{t.by}</dt>
                    <dd className="truncate text-right">{chosen.by}</dd>
                  </>
                ) : null}
              </dl>
              <button type="button" onClick={() => open(chosen)} className={cn("mt-1 h-8 rounded-lg bg-primary text-[12.5px] font-medium text-primary-foreground hover:opacity-90", FOCUS)}>
                {t.open}
              </button>
            </div>
          ) : (
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">{t.pick}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
