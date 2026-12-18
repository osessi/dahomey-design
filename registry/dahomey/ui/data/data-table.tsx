/*
 * Dahomey data table: a dense, keyboard-first grid for records.
 *
 * Sort (Maj+clic for several rules), show, hide, resize and reorder columns, a sticky header
 * and first column, rows virtualised so ten thousand of them scroll like ten, row selection
 * with a floating bulk-action bar, inline cell editing, pagination or infinite scroll, and
 * loading and empty states. Columns are TanStack Table columns underneath; rows are drawn by
 * TanStack Virtual.
 *
 * Keyboard: the body is an ARIA grid with one tab stop. Arrows (or H J K L) move between
 * cells, Page Up/Down by a screen, Home/End to the row's ends, Ctrl+Home/End to the corners.
 * Space or X selects the row, Maj+Espace extends, ⌘A selects all, Échap clears. Entrée or F2
 * edits an editable cell (Entrée validates, Échap cancels, Tab moves on); Entrée on another
 * cell opens the row.
 */
"use client";

import { Menu } from "@base-ui/react/menu";
import { Select } from "@base-ui/react/select";
import { type ColumnDef, type ColumnOrderState, type ColumnSizingState, type VisibilityState, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/dahomey/checkbox";
import { Skeleton } from "@/components/dahomey/motion/skeleton";
import { FOCUS, GHOST, Icon, LiveRegion, OPTION, POPUP, Rosette, Dot, useControllableState } from "./data-ui";
import type { FieldOption, FieldType } from "./filters";
import { type SortRule, clampWidth, moveColumn, nextSort, sortRows } from "./table-core";

export type { SortRule } from "./table-core";

export type DataTableLocale = "fr" | "en";

export type DataColumn<Row> = {
  id: string;
  header: string;
  /** Reads the cell's value. Default: `row[id]`. */
  accessor?: (row: Row) => unknown;
  /** The value's kind: drives default formatting, sorting, editing and filter operators. */
  type?: FieldType;
  /** Choices of a `select` or `multi` column, with their colours. */
  options?: FieldOption[];
  /** Custom cell content. Receives the row and the value. */
  cell?: (ctx: { row: Row; value: unknown }) => React.ReactNode;
  /** Width in px. Default 160. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  align?: "start" | "end";
  /** Default true. */
  sortable?: boolean;
  /** Default true, except for the pinned column. */
  hideable?: boolean;
  /** Edit in place with Entrée, F2 or a double-click (text, number and select columns). */
  editable?: boolean;
  /** Keep this column first and sticky while scrolling sideways. Only the first column may be pinned. */
  pinned?: boolean;
  /** Hidden until shown from the Colonnes menu. */
  hidden?: boolean;
};

export type DataTableProps<Row> = {
  data: Row[];
  columns: DataColumn<Row>[];
  /** Stable id of a row. Default: `row.id`. */
  getRowId?: (row: Row) => string;
  /** Accessible name of the grid: « Contacts ». */
  label: string;
  locale?: DataTableLocale;

  sorting?: SortRule[];
  defaultSorting?: SortRule[];
  onSortingChange?: (sorting: SortRule[]) => void;
  /** Sort outside (a server): rows are shown in the order given. */
  manualSorting?: boolean;

  /** Show the checkbox column. Default true. */
  selectable?: boolean;
  selection?: string[];
  defaultSelection?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Buttons of the floating bar shown while rows are selected. */
  bulkActions?: (ctx: { ids: string[]; clear: () => void }) => React.ReactNode;

  /** Called after an inline edit with the parsed value. */
  onCellEdit?: (rowId: string, columnId: string, value: unknown) => void;
  /** Entrée or a double-click on a non-editable cell, and the « Ouvrir » button of the first column. */
  onRowOpen?: (row: Row) => void;

  /** Page through the rows instead of scrolling them all. */
  pageSize?: number;
  /** Infinite scroll: called when the last rows come into view and `hasMore` is true. */
  onEndReached?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;

  loading?: boolean;
  /** Drawn when there are no rows: say why, and what to do. */
  empty?: React.ReactNode;

  /** Left side of the bar above the grid (filters, views). The Colonnes menu sits on the right. */
  toolbar?: React.ReactNode;
  /** Show the Colonnes menu. Default true. */
  columnsMenu?: boolean;
  /** Row height. Default `compact` (36 px). */
  density?: "compact" | "comfortable";
  /** Height of the scroll area (CSS length). Default 560 px. */
  height?: number | string;
  className?: string;
};

const T = {
  fr: {
    select: "Sélectionner la ligne",
    selectAll: "Tout sélectionner",
    selected: (n: number) => `${n.toLocaleString("fr-FR")} sélectionnée${n > 1 ? "s" : ""}`,
    selectEvery: (n: number) => `Sélectionner les ${n.toLocaleString("fr-FR")}`,
    clear: "Effacer la sélection",
    rows: (n: number) => `${n.toLocaleString("fr-FR")} ligne${n > 1 ? "s" : ""}`,
    columns: "Colonnes",
    showAll: "Tout afficher",
    sortAsc: "Trier par ordre croissant",
    sortDesc: "Trier par ordre décroissant",
    unsort: "Retirer le tri",
    hide: "Masquer la colonne",
    moveLeft: "Déplacer à gauche",
    moveRight: "Déplacer à droite",
    columnMenu: (h: string) => `Options de la colonne ${h}`,
    resize: (h: string) => `Largeur de la colonne ${h}`,
    open: "Ouvrir",
    loading: "Chargement des lignes",
    loadingMore: "Chargement de la suite",
    emptyTitle: "Aucune ligne",
    emptyText: "Rien à afficher pour l'instant.",
    page: (from: number, to: number, total: number) => `${from.toLocaleString("fr-FR")}–${to.toLocaleString("fr-FR")} sur ${total.toLocaleString("fr-FR")}`,
    prev: "Page précédente",
    next: "Page suivante",
    sorted: (h: string, desc: boolean) => `Trié par ${h}, ordre ${desc ? "décroissant" : "croissant"}`,
    unsorted: "Tri retiré",
    edited: (h: string) => `${h} modifié`,
    yes: "Oui",
  },
  en: {
    select: "Select row",
    selectAll: "Select all",
    selected: (n: number) => `${n.toLocaleString("en-GB")} selected`,
    selectEvery: (n: number) => `Select all ${n.toLocaleString("en-GB")}`,
    clear: "Clear selection",
    rows: (n: number) => `${n.toLocaleString("en-GB")} row${n > 1 ? "s" : ""}`,
    columns: "Columns",
    showAll: "Show all",
    sortAsc: "Sort ascending",
    sortDesc: "Sort descending",
    unsort: "Remove sort",
    hide: "Hide column",
    moveLeft: "Move left",
    moveRight: "Move right",
    columnMenu: (h: string) => `${h} column options`,
    resize: (h: string) => `${h} column width`,
    open: "Open",
    loading: "Loading rows",
    loadingMore: "Loading more",
    emptyTitle: "No rows",
    emptyText: "Nothing to show yet.",
    page: (from: number, to: number, total: number) => `${from}–${to} of ${total.toLocaleString("en-GB")}`,
    prev: "Previous page",
    next: "Next page",
    sorted: (h: string, desc: boolean) => `Sorted by ${h}, ${desc ? "descending" : "ascending"}`,
    unsorted: "Sort removed",
    edited: (h: string) => `${h} updated`,
    yes: "Yes",
  },
};

const SELECT_WIDTH = 40;

const defaultRowId = (row: unknown) => String((row as { id?: unknown }).id);

/** Reads a column's value from a row. */
export function readColumn<Row>(row: Row, column: DataColumn<Row>): unknown {
  return column.accessor ? column.accessor(row) : (row as Record<string, unknown>)[column.id];
}

/** The filter fields matching a table's columns, so a filter bar and the table share one model. */
export function columnsToFields<Row>(columns: DataColumn<Row>[]) {
  return columns.map((c) => ({ id: c.id, label: c.header, type: c.type ?? "text", options: c.options, accessor: (row: Row) => readColumn(row, c) }));
}

/* ------------------------------------------------------------ formatting */

function formatValue(value: unknown, column: DataColumn<unknown>, locale: DataTableLocale): React.ReactNode {
  if (value === null || value === undefined || value === "") return null;
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  switch (column.type) {
    case "number":
      return typeof value === "number" ? value.toLocaleString(tag) : String(value);
    case "date": {
      const d = value instanceof Date ? value : new Date(String(value).length === 10 ? `${value}T00:00:00` : String(value));
      return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString(tag, { day: "numeric", month: "short", year: "numeric" });
    }
    case "boolean":
      return value === true ? <Rosette className="size-3.5 text-primary" /> : null;
    case "select": {
      const o = column.options?.find((x) => x.value === value);
      return (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Dot color={o?.color} />
          <span className="truncate">{o?.label ?? String(value)}</span>
        </span>
      );
    }
    case "multi": {
      const list = Array.isArray(value) ? value : [value];
      return (
        <span className="flex min-w-0 gap-1 overflow-hidden">
          {list.map((v) => {
            const o = column.options?.find((x) => x.value === v);
            return (
              <span key={String(v)} className="inline-flex h-5 shrink-0 items-center rounded-[5px] bg-surface-3 px-1.5 text-[12px] text-muted-foreground">
                {o?.label ?? String(v)}
              </span>
            );
          })}
        </span>
      );
    }
    default:
      return String(value);
  }
}

function parseEdit(text: string, type: FieldType | undefined): unknown {
  if (type === "number") {
    const n = Number(text.replace(/\s/g, "").replace(",", "."));
    return text.trim() === "" ? null : Number.isFinite(n) ? n : null;
  }
  return text;
}

/* --------------------------------------------------------------- component */

type Active = { r: number; c: number };

export function DataTable<Row>(props: DataTableProps<Row>) {
  const {
    data,
    columns,
    getRowId = defaultRowId,
    label,
    locale = "fr",
    manualSorting = false,
    selectable = true,
    bulkActions,
    onCellEdit,
    onRowOpen,
    pageSize,
    onEndReached,
    hasMore = false,
    loadingMore = false,
    loading = false,
    empty,
    toolbar,
    columnsMenu = true,
    density = "compact",
    height = 560,
    className,
  } = props;
  const t = T[locale];
  const reduced = useReducedMotion() ?? false;
  const rowHeight = density === "compact" ? 36 : 44;

  const [sorting, setSorting] = useControllableState(props.sorting, props.defaultSorting ?? [], props.onSortingChange);
  const [selection, setSelection] = useControllableState<string[]>(props.selection, props.defaultSelection ?? [], props.onSelectionChange);
  const selected = React.useMemo(() => new Set(selection), [selection]);
  const [page, setPage] = React.useState(0);
  const [announce, setAnnounce] = React.useState("");

  const byId = React.useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);
  const pinnedId = columns[0]?.pinned ? columns[0].id : null;

  /* sorted, then paged rows */
  const sorted = React.useMemo(() => {
    if (manualSorting || sorting.length === 0) return data;
    return sortRows(data, sorting, (row, id) => {
      const c = byId.get(id);
      return c ? readColumn(row, c) : undefined;
    }, locale === "fr" ? "fr" : "en");
  }, [data, sorting, manualSorting, byId, locale]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(sorted.length / pageSize)) : 1;
  React.useEffect(() => {
    if (page > pageCount - 1) setPage(pageCount - 1);
  }, [page, pageCount]);
  const visibleRows = React.useMemo(() => (pageSize ? sorted.slice(page * pageSize, (page + 1) * pageSize) : sorted), [sorted, page, pageSize]);

  /* columns: TanStack keeps sizes, visibility and order */
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() => Object.fromEntries(columns.filter((c) => c.hidden).map((c) => [c.id, false])));
  const [columnOrder, setColumnOrder] = React.useState<ColumnOrderState>(() => columns.map((c) => c.id));
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>({});

  const defs = React.useMemo<ColumnDef<Row>[]>(
    () =>
      columns.map((c) => ({
        id: c.id,
        accessorFn: (row: Row) => readColumn(row, c),
        header: c.header,
        size: c.width ?? 160,
        minSize: c.minWidth ?? 72,
        maxSize: c.maxWidth ?? 640,
        enableHiding: c.hideable ?? !c.pinned,
      })),
    [columns],
  );

  const table = useReactTable({
    data: visibleRows,
    columns: defs,
    getRowId: (row) => getRowId(row),
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    columnResizeMode: "onChange",
    state: { columnVisibility, columnOrder, columnSizing },
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
  });

  const leaf = table.getVisibleLeafColumns();
  const rows = table.getRowModel().rows;
  const totalWidth = leaf.reduce((s, c) => s + c.getSize(), 0) + (selectable ? SELECT_WIDTH : 0);
  const colCount = leaf.length + (selectable ? 1 : 0);
  const pinnedVisible = pinnedId !== null && leaf[0]?.id === pinnedId;

  /* virtual rows */
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({ count: rows.length, getScrollElement: () => scrollRef.current, estimateSize: () => rowHeight, overscan: 14 });
  const items = virtualizer.getVirtualItems();
  const padTop = items.length ? items[0].start : 0;
  const padBottom = items.length ? virtualizer.getTotalSize() - items[items.length - 1].end : 0;

  const lastIndex = items.length ? items[items.length - 1].index : -1;
  React.useEffect(() => {
    if (!onEndReached || !hasMore || loadingMore || loading) return;
    if (lastIndex >= rows.length - 8 && rows.length > 0) onEndReached();
  }, [lastIndex, rows.length, hasMore, loadingMore, loading, onEndReached]);

  // A shadow under the header and beside the pinned column once the grid scrolls.
  const [scrolled, setScrolled] = React.useState({ x: false, y: false });
  const onScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const next = { x: el.scrollLeft > 0, y: el.scrollTop > 0 };
    setScrolled((s) => (s.x === next.x && s.y === next.y ? s : next));
  }, []);

  /* selection */
  const anchor = React.useRef<number | null>(null);
  const toggleRow = React.useCallback(
    (index: number, range: boolean) => {
      const id = rows[index]?.id;
      if (!id) return;
      const on = !selected.has(id);
      if (range && anchor.current !== null) {
        const [a, b] = [Math.min(anchor.current, index), Math.max(anchor.current, index)];
        const ids = rows.slice(a, b + 1).map((r) => r.id);
        const next = new Set(selected);
        for (const x of ids) next.add(x);
        setSelection([...next]);
      } else {
        setSelection(on ? [...selection, id] : selection.filter((x) => x !== id));
      }
      anchor.current = index;
    },
    [rows, selected, selection, setSelection],
  );
  const pageIds = React.useMemo(() => rows.map((r) => r.id), [rows]);
  const allOnPage = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const someOnPage = pageIds.some((id) => selected.has(id));
  const toggleAll = () => {
    if (allOnPage) setSelection(selection.filter((id) => !pageIds.includes(id)));
    else setSelection([...new Set([...selection, ...pageIds])]);
  };
  const clear = React.useCallback(() => setSelection([]), [setSelection]);

  /* sorting */
  const sortBy = (id: string, additive: boolean) => {
    const next = nextSort(sorting, id, additive);
    setSorting(next);
    const rule = next.find((r) => r.id === id);
    setAnnounce(rule ? t.sorted(byId.get(id)?.header ?? id, rule.desc) : t.unsorted);
  };
  const setSort = (id: string, desc: boolean | null) => {
    setSorting(desc === null ? sorting.filter((r) => r.id !== id) : [{ id, desc }]);
  };

  /* column order */
  const move = (id: string, to: number | { before: string }) => {
    const order = columnOrder.length ? columnOrder : columns.map((c) => c.id);
    setColumnOrder(moveColumn(order, id, to, pinnedId ? [pinnedId] : []));
  };
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [dropTarget, setDropTarget] = React.useState<{ id: string; after: boolean } | null>(null);

  /* active cell and editing */
  const [active, setActive] = React.useState<Active>({ r: 0, c: selectable ? 1 : 0 });
  const [editing, setEditing] = React.useState<{ rowId: string; colId: string } | null>(null);
  const focusWanted = React.useRef(false);
  const tableRef = React.useRef<HTMLTableElement>(null);

  const clampActive = React.useCallback((a: Active): Active => ({ r: Math.max(0, Math.min(rows.length - 1, a.r)), c: Math.max(0, Math.min(colCount - 1, a.c)) }), [rows.length, colCount]);

  const moveTo = React.useCallback(
    (next: Active) => {
      const a = clampActive(next);
      setActive(a);
      focusWanted.current = true;
      virtualizer.scrollToIndex(a.r, { align: "auto" });
    },
    [clampActive, virtualizer],
  );

  React.useEffect(() => {
    if (!focusWanted.current) return;
    const cell = tableRef.current?.querySelector<HTMLElement>(`[data-cell="${active.r}:${active.c}"]`);
    if (cell) {
      focusWanted.current = false;
      cell.focus({ preventScroll: false });
    }
  });

  const columnAt = (c: number) => leaf[c - (selectable ? 1 : 0)];
  const isEditable = (c: number) => {
    const col = columnAt(c);
    const def = col ? byId.get(col.id) : undefined;
    return !!def?.editable && !!onCellEdit && (def.type === undefined || def.type === "text" || def.type === "number" || def.type === "select");
  };

  const startEdit = (r: number, c: number) => {
    const row = rows[r];
    const col = columnAt(c);
    if (!row || !col || !isEditable(c)) return false;
    setEditing({ rowId: row.id, colId: col.id });
    return true;
  };

  const commitEdit = (rowId: string, colId: string, value: unknown, then?: "right" | "stay") => {
    setEditing(null);
    onCellEdit?.(rowId, colId, value);
    setAnnounce(t.edited(byId.get(colId)?.header ?? colId));
    moveTo({ r: active.r, c: then === "right" ? active.c + 1 : active.c });
  };
  const cancelEdit = () => {
    setEditing(null);
    moveTo(active);
  };

  const onGridKey = (e: React.KeyboardEvent<HTMLTableElement>) => {
    const target = e.target as HTMLElement;
    if (!target.matches("[data-cell]") || editing) return;
    const mod = e.metaKey || e.ctrlKey;
    const pageRows = Math.max(1, Math.floor((scrollRef.current?.clientHeight ?? 400) / rowHeight) - 2);
    const key = e.key;
    let next: Active | null = null;
    if (key === "ArrowDown" || (key === "j" && !mod)) next = { r: active.r + 1, c: active.c };
    else if (key === "ArrowUp" || (key === "k" && !mod)) next = { r: active.r - 1, c: active.c };
    else if (key === "ArrowRight" || (key === "l" && !mod)) next = { r: active.r, c: active.c + 1 };
    else if (key === "ArrowLeft" || (key === "h" && !mod)) next = { r: active.r, c: active.c - 1 };
    else if (key === "PageDown") next = { r: active.r + pageRows, c: active.c };
    else if (key === "PageUp") next = { r: active.r - pageRows, c: active.c };
    else if (key === "Home") next = mod ? { r: 0, c: 0 } : { r: active.r, c: 0 };
    else if (key === "End") next = mod ? { r: rows.length - 1, c: colCount - 1 } : { r: active.r, c: colCount - 1 };
    if (next) {
      e.preventDefault();
      if (e.shiftKey && selectable && (key === "ArrowDown" || key === "ArrowUp")) {
        if (anchor.current === null) anchor.current = active.r;
        toggleRow(clampActive(next).r, true);
      }
      moveTo(next);
      return;
    }
    if ((key === " " || key === "x") && selectable && !mod) {
      e.preventDefault();
      toggleRow(active.r, e.shiftKey);
      return;
    }
    if (key === "a" && mod && selectable) {
      e.preventDefault();
      setSelection(sorted.map(getRowId));
      return;
    }
    if (key === "Escape" && selection.length) {
      e.preventDefault();
      clear();
      return;
    }
    if (key === "F2" || key === "Enter") {
      e.preventDefault();
      if (startEdit(active.r, active.c)) return;
      if (key === "Enter" && onRowOpen && rows[active.r]) onRowOpen(rows[active.r].original);
    }
  };

  /* --------------------------------------------------------------- render */

  const stickyLeft = (c: number) => (selectable ? (c === 0 ? 0 : SELECT_WIDTH) : 0);
  const isSticky = (c: number) => (selectable && c === 0) || (pinnedVisible && c === (selectable ? 1 : 0));
  const edgeCell = pinnedVisible ? (selectable ? 1 : 0) : selectable ? 0 : -1;

  const cellBase = "h-[inherit] overflow-hidden px-3 text-[13px] whitespace-nowrap outline-none";
  const stickyCls = (c: number) =>
    isSticky(c) ? cn("sticky z-[1]", c === edgeCell && scrolled.x && "shadow-[inset_-1px_0_0_var(--border),6px_0_8px_-6px_rgb(0_0_0/0.35)]") : "";

  const columnsButton = columnsMenu && (
    <Menu.Root>
      <Menu.Trigger className={cn(GHOST, FOCUS)} aria-label={t.columns}>
        <Icon.columns />
        <span className="max-sm:sr-only">{t.columns}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
          <Menu.Popup className={cn(POPUP, "max-h-[min(420px,var(--available-height))] w-56 overflow-y-auto p-1")}>
            <Menu.Group>
              <Menu.GroupLabel className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase">{t.columns}</Menu.GroupLabel>
              {table.getAllLeafColumns().map((col) => {
                const def = byId.get(col.id)!;
                return (
                  <Menu.CheckboxItem
                    key={col.id}
                    checked={col.getIsVisible()}
                    disabled={!col.getCanHide()}
                    closeOnClick={false}
                    onCheckedChange={(v) => col.toggleVisibility(v)}
                    className={cn(OPTION, "pl-8")}
                  >
                    <Menu.CheckboxItemIndicator className="absolute left-2 flex text-primary">
                      <Icon.check className="size-3.5" />
                    </Menu.CheckboxItemIndicator>
                    <span className="truncate">{def.header}</span>
                  </Menu.CheckboxItem>
                );
              })}
            </Menu.Group>
            <Menu.Separator className="mx-2 my-1 h-px bg-border" />
            <Menu.Item className={OPTION} onClick={() => setColumnVisibility({})}>
              <Icon.eye className="text-muted-foreground" />
              {t.showAll}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );

  const showBar = toolbar !== undefined || columnsMenu;
  const count = sorted.length;

  return (
    <div className={cn("@container relative flex min-w-0 flex-col rounded-xl bg-surface-1", className)} data-slot="data-table">
      <LiveRegion message={announce} />
      {showBar && (
        <div className="flex min-h-12 flex-wrap items-center gap-2 px-2.5 py-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{toolbar}</div>
          {columnsButton}
        </div>
      )}

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="relative min-h-0 overflow-auto overscroll-contain [scrollbar-color:var(--surface-3)_transparent] [scrollbar-width:thin]"
        style={{ height }}
      >
        <table
          ref={tableRef}
          role="grid"
          aria-label={label}
          aria-rowcount={count + 1}
          aria-colcount={colCount}
          aria-multiselectable={selectable || undefined}
          aria-busy={loading || undefined}
          onKeyDown={onGridKey}
          className="border-separate border-spacing-0 [table-layout:fixed]"
          style={{ width: "100%", minWidth: totalWidth }}
        >
          <colgroup>
            {selectable && <col style={{ width: SELECT_WIDTH }} />}
            {leaf.map((col) => (
              <col key={col.id} style={{ width: col.getSize() }} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr aria-rowindex={1} style={{ height: rowHeight }}>
              {selectable && (
                <th
                  scope="col"
                  className={cn(
                    "sticky top-0 left-0 z-[3] bg-surface-1 px-0 text-left",
                    scrolled.y && "shadow-[inset_0_-1px_0_var(--border)]",
                    edgeCell === 0 && scrolled.x && "shadow-[inset_-1px_0_0_var(--border)]",
                  )}
                >
                  <span className="flex h-full items-center justify-center">
                    <Checkbox aria-label={t.selectAll} checked={allOnPage} indeterminate={!allOnPage && someOnPage} onCheckedChange={toggleAll} disabled={rows.length === 0} />
                  </span>
                </th>
              )}
              {leaf.map((col, i) => {
                const def = byId.get(col.id)!;
                const rule = sorting.find((r) => r.id === col.id);
                const ruleIndex = sorting.findIndex((r) => r.id === col.id);
                const c = i + (selectable ? 1 : 0);
                const pinned = def.pinned && i === 0;
                const canSort = def.sortable !== false;
                const visibleIndex = i;
                const target = dropTarget?.id === col.id ? dropTarget : null;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={rule ? (rule.desc ? "descending" : "ascending") : undefined}
                    draggable={!pinned}
                    onDragStart={(e) => {
                      if ((e.target as HTMLElement).closest("[data-resizer]")) return e.preventDefault();
                      setDragging(col.id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", col.id);
                    }}
                    onDragOver={(e) => {
                      if (!dragging || dragging === col.id || pinned) return;
                      e.preventDefault();
                      const box = e.currentTarget.getBoundingClientRect();
                      const after = e.clientX > box.left + box.width / 2;
                      if (target?.after !== after || !target) setDropTarget({ id: col.id, after });
                    }}
                    onDragLeave={() => setDropTarget((d) => (d?.id === col.id ? null : d))}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragging && target) {
                        const after = leaf[visibleIndex + 1]?.id;
                        move(dragging, target.after ? (after ? { before: after } : 999) : { before: col.id });
                      }
                      setDragging(null);
                      setDropTarget(null);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setDropTarget(null);
                    }}
                    className={cn(
                      "group/th sticky top-0 z-[2] bg-surface-1 p-0 text-left align-middle text-[12px] font-medium text-muted-foreground",
                      pinned && "z-[3]",
                      isSticky(c) && "left-[var(--sticky-left)]",
                      scrolled.y && "shadow-[inset_0_-1px_0_var(--border)]",
                      c === edgeCell && scrolled.x && "shadow-[inset_-1px_0_0_var(--border),inset_0_-1px_0_var(--border)]",
                      dragging === col.id && "opacity-50",
                    )}
                    style={isSticky(c) ? ({ "--sticky-left": `${stickyLeft(c)}px` } as React.CSSProperties) : undefined}
                  >
                    <div className={cn("relative flex h-full items-center", def.align === "end" && "flex-row-reverse")}>
                      {canSort ? (
                        <button
                          type="button"
                          onClick={(e) => sortBy(col.id, e.shiftKey)}
                          className={cn(
                            "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1.5 px-3 transition-colors hover:text-foreground",
                            def.align === "end" && "flex-row-reverse text-right",
                            rule && "text-foreground",
                            "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
                          )}
                        >
                          <span className="truncate">{def.header}</span>
                          {rule ? (
                            <span className="inline-flex items-center text-foreground">
                              {rule.desc ? <Icon.arrowDown className="size-3.5" /> : <Icon.arrowUp className="size-3.5" />}
                              {sorting.length > 1 && <span className="font-mono text-[10px]">{ruleIndex + 1}</span>}
                            </span>
                          ) : (
                            <Icon.sort className="size-3.5 opacity-0 transition-opacity group-hover/th:opacity-60" />
                          )}
                        </button>
                      ) : (
                        <span className={cn("flex-1 truncate px-3", def.align === "end" && "text-right")}>{def.header}</span>
                      )}
                      <Menu.Root>
                        <Menu.Trigger
                          aria-label={t.columnMenu(def.header)}
                          className="mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/th:opacity-100 hover:bg-surface-3 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-popup-open:opacity-100"
                        >
                          <Icon.chevronDown className="size-3.5" />
                        </Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Positioner side="bottom" align="start" sideOffset={4} className="z-50">
                            <Menu.Popup className={cn(POPUP, "w-52 p-1")}>
                              {canSort && (
                                <>
                                  <Menu.Item className={OPTION} onClick={() => setSort(col.id, false)}>
                                    <Icon.arrowUp className="text-muted-foreground" />
                                    {t.sortAsc}
                                  </Menu.Item>
                                  <Menu.Item className={OPTION} onClick={() => setSort(col.id, true)}>
                                    <Icon.arrowDown className="text-muted-foreground" />
                                    {t.sortDesc}
                                  </Menu.Item>
                                  {rule && (
                                    <Menu.Item className={OPTION} onClick={() => setSort(col.id, null)}>
                                      <Icon.close className="text-muted-foreground" />
                                      {t.unsort}
                                    </Menu.Item>
                                  )}
                                  <Menu.Separator className="mx-2 my-1 h-px bg-border" />
                                </>
                              )}
                              <Menu.Item className={OPTION} disabled={pinned || visibleIndex <= (pinnedVisible ? 1 : 0)} onClick={() => move(col.id, -1)}>
                                <Icon.chevronLeft className="text-muted-foreground" />
                                {t.moveLeft}
                              </Menu.Item>
                              <Menu.Item className={OPTION} disabled={pinned || visibleIndex >= leaf.length - 1} onClick={() => move(col.id, 1)}>
                                <Icon.chevronRight className="text-muted-foreground" />
                                {t.moveRight}
                              </Menu.Item>
                              <Menu.Item className={OPTION} disabled={!col.getCanHide()} onClick={() => col.toggleVisibility(false)}>
                                <Icon.eyeOff className="text-muted-foreground" />
                                {t.hide}
                              </Menu.Item>
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.Root>
                      {target && <span aria-hidden="true" className={cn("absolute inset-y-1.5 w-0.5 rounded-full bg-primary", target.after ? "-right-px" : "-left-px")} />}
                      <ResizeHandle
                        label={t.resize(def.header)}
                        width={col.getSize()}
                        min={col.columnDef.minSize ?? 72}
                        max={col.columnDef.maxSize ?? 640}
                        resizing={col.getIsResizing()}
                        onPointer={table.getHeaderGroups()[0].headers.find((h) => h.column.id === col.id)?.getResizeHandler()}
                        onStep={(dw) => setColumnSizing((s) => ({ ...s, [col.id]: clampWidth(col.getSize() + dw, col.columnDef.minSize ?? 72, col.columnDef.maxSize ?? 640) }))}
                      />
                    </div>
                  </th>
                );
              })}
              <th aria-hidden="true" className={cn("sticky top-0 z-[2] bg-surface-1 p-0", scrolled.y && "shadow-[inset_0_-1px_0_var(--border)]")} />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 10 }, (_, i) => (
                <tr key={i} style={{ height: rowHeight }} aria-hidden="true">
                  {selectable && (
                    <td className="px-3">
                      <Skeleton index={i} className="mx-auto size-4 rounded-[5px]" />
                    </td>
                  )}
                  {leaf.map((col, j) => (
                    <td key={col.id} className="px-3">
                      <Skeleton index={i + j} className="h-3 rounded-[4px]" style={{ width: `${[72, 56, 40, 64, 48][(i + j) % 5]}%` }} />
                    </td>
                  ))}
                  <td />
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colCount + 1} className="p-0">
                  <div className="sticky left-0 grid min-h-[240px] place-content-center justify-items-center gap-1.5 px-6 py-10 text-center" style={{ width: scrollRef.current?.clientWidth }}>
                    {empty ?? (
                      <>
                        <Icon.table className="mb-1 size-6 text-muted-foreground" />
                        <p className="text-[14px] font-medium">{t.emptyTitle}</p>
                        <p className="text-[13px] text-muted-foreground">{t.emptyText}</p>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              <>
                {padTop > 0 && (
                  <tr aria-hidden="true">
                    <td colSpan={colCount + 1} style={{ height: padTop, padding: 0 }} />
                  </tr>
                )}
                {items.map((vi) => {
                  const row = rows[vi.index];
                  const isSel = selected.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      aria-rowindex={vi.index + 2 + (pageSize ? page * pageSize : 0)}
                      aria-selected={selectable ? isSel : undefined}
                      data-selected={isSel || undefined}
                      className="group/row"
                      style={{ height: rowHeight }}
                    >
                      {selectable && (
                        <td
                          data-cell={`${vi.index}:0`}
                          tabIndex={active.r === vi.index && active.c === 0 ? 0 : -1}
                          onFocus={() => setActive({ r: vi.index, c: 0 })}
                          className={cn(cellBase, "sticky left-0 z-[1] px-0", rowBg, focusCell, stickyCls(0))}
                        >
                          <span className="flex h-full items-center justify-center">
                            <Checkbox
                              tabIndex={-1}
                              aria-label={t.select}
                              checked={isSel}
                              onMouseDown={(e) => {
                                if (e.shiftKey) e.preventDefault();
                              }}
                              onClick={(e) => {
                                e.preventDefault();
                                toggleRow(vi.index, e.shiftKey);
                              }}
                            />
                          </span>
                        </td>
                      )}
                      {row.getVisibleCells().map((cell, j) => {
                        const c = j + (selectable ? 1 : 0);
                        const def = byId.get(cell.column.id)!;
                        const value = cell.getValue();
                        const isEditing = editing?.rowId === row.id && editing.colId === def.id;
                        const pinned = def.pinned && j === 0;
                        return (
                          <td
                            key={cell.id}
                            data-cell={`${vi.index}:${c}`}
                            tabIndex={!isEditing && active.r === vi.index && active.c === c ? 0 : -1}
                            onFocus={(e) => {
                              if (e.target === e.currentTarget) setActive({ r: vi.index, c });
                            }}
                            onMouseDown={() => setActive({ r: vi.index, c })}
                            onDoubleClick={() => {
                              if (!startEdit(vi.index, c) && onRowOpen) onRowOpen(row.original);
                            }}
                            className={cn(
                              cellBase,
                              rowBg,
                              focusCell,
                              stickyCls(c),
                              isSticky(c) && "left-[var(--sticky-left)]",
                              def.align === "end" && "text-right tabular-nums",
                              def.type === "number" && "tabular-nums",
                              pinned && "font-medium",
                              isEditing && "p-0",
                            )}
                            style={isSticky(c) ? ({ "--sticky-left": `${stickyLeft(c)}px` } as React.CSSProperties) : undefined}
                          >
                            {isEditing ? (
                              <CellEditor
                                column={def as DataColumn<unknown>}
                                value={value}
                                onCommit={(v, then) => commitEdit(row.id, def.id, v, then)}
                                onCancel={cancelEdit}
                              />
                            ) : (
                              <span className={cn("flex h-full min-w-0 items-center gap-2", def.align === "end" && "justify-end")}>
                                <span className="min-w-0 truncate">{def.cell ? def.cell({ row: row.original, value }) : formatValue(value, def as DataColumn<unknown>, locale)}</span>
                                {pinned && onRowOpen && (
                                  <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => onRowOpen(row.original)}
                                    className="ml-auto inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-surface-3 px-1.5 text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 hover:text-foreground"
                                  >
                                    {t.open}
                                    <Icon.arrowRight className="size-3" />
                                  </button>
                                )}
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td aria-hidden="true" className={rowBg} />
                    </tr>
                  );
                })}
                {padBottom > 0 && (
                  <tr aria-hidden="true">
                    <td colSpan={colCount + 1} style={{ height: padBottom, padding: 0 }} />
                  </tr>
                )}
                {loadingMore &&
                  Array.from({ length: 3 }, (_, i) => (
                    <tr key={`more-${i}`} style={{ height: rowHeight }} aria-hidden="true">
                      {selectable && <td />}
                      {leaf.map((col, j) => (
                        <td key={col.id} className="px-3">
                          <Skeleton index={i + j} className="h-3 rounded-[4px]" style={{ width: `${[64, 48, 56][(i + j) % 3]}%` }} />
                        </td>
                      ))}
                      <td />
                    </tr>
                  ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[12px] text-muted-foreground">
        <span aria-live="polite" className="tabular-nums">
          {loading ? t.loading : loadingMore ? t.loadingMore : t.rows(count)}
          {selection.length > 0 && <span className="text-foreground"> · {t.selected(selection.length)}</span>}
        </span>
        {pageSize && pageCount > 1 && (
          <span className="flex items-center gap-1">
            <span className="mr-1 tabular-nums">{t.page(page * pageSize + 1, Math.min(count, (page + 1) * pageSize), count)}</span>
            <button type="button" aria-label={t.prev} disabled={page === 0} onClick={() => setPage((p) => p - 1)} className={cn(GHOST, FOCUS, "size-7 justify-center px-0")}>
              <Icon.chevronLeft />
            </button>
            <button type="button" aria-label={t.next} disabled={page >= pageCount - 1} onClick={() => setPage((p) => p + 1)} className={cn(GHOST, FOCUS, "size-7 justify-center px-0")}>
              <Icon.chevronRight />
            </button>
          </span>
        )}
      </div>

      <AnimatePresence>
        {selection.length > 0 && (
          <motion.div
            key="bulk"
            role="toolbar"
            aria-label={t.selected(selection.length)}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 520, damping: 38, mass: 0.7 }}
            className="absolute bottom-14 left-1/2 z-[5] flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-xl bg-[var(--surface-3)] p-1 pr-1.5 text-[13px] text-foreground shadow-[0_16px_40px_-16px_rgb(0_0_0/0.6)] [scrollbar-width:none]"
            data-slot="bulk-bar"
          >
            <button type="button" onClick={clear} aria-label={t.clear} aria-keyshortcuts="Escape" className={cn(GHOST, FOCUS, "w-7 justify-center px-0 hover:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]")}>
              <Icon.close className="size-3.5" />
            </button>
            <span className="shrink-0 pr-1 font-medium tabular-nums">{t.selected(selection.length)}</span>
            {selection.length < count && (
              <button type="button" onClick={() => setSelection(sorted.map(getRowId))} className="shrink-0 cursor-pointer rounded-md px-1.5 py-1 text-[12px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none @max-3xl:hidden">
                {t.selectEvery(count)}
              </button>
            )}
            {bulkActions && (
              <>
                <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />
                <span className="flex shrink-0 items-center gap-0.5 [&_button]:bg-transparent [&_button:hover]:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)] @max-xl:[&_button>span]:sr-only">{bulkActions({ ids: selection, clear })}</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const rowBg =
  "bg-surface-1 transition-colors duration-100 group-hover/row:bg-[color-mix(in_srgb,var(--surface-1),var(--foreground)_4%)] group-data-[selected]/row:bg-[color-mix(in_oklab,var(--surface-1),var(--primary)_10%)] motion-reduce:transition-none";
const focusCell = "focus-visible:inset-ring-2 focus-visible:inset-ring-ring";

/* ---------------------------------------------------------------- resizer */

function ResizeHandle({
  label,
  width,
  min,
  max,
  resizing,
  onPointer,
  onStep,
}: {
  label: string;
  width: number;
  min: number;
  max: number;
  resizing: boolean;
  onPointer?: (event: unknown) => void;
  onStep: (delta: number) => void;
}) {
  return (
    <div
      data-resizer
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={-1}
      onMouseDown={(e) => {
        e.stopPropagation();
        onPointer?.(e);
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
        onPointer?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          onStep((e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 48 : 16));
        }
      }}
      onDoubleClick={() => onStep(160 - width)}
      className="group/rz absolute inset-y-0 -right-1.5 z-[1] flex w-3 cursor-col-resize touch-none justify-center outline-none select-none"
    >
      <span className={cn("my-2 w-0.5 rounded-full bg-transparent transition-colors group-hover/rz:bg-primary group-focus-visible/rz:bg-primary", resizing && "bg-primary")} />
    </div>
  );
}

/* ----------------------------------------------------------------- editor */

function CellEditor({
  column,
  value,
  onCommit,
  onCancel,
}: {
  column: DataColumn<unknown>;
  value: unknown;
  onCommit: (value: unknown, then?: "right" | "stay") => void;
  onCancel: () => void;
}) {
  const done = React.useRef(false);
  const finish = (v: unknown, then?: "right" | "stay") => {
    if (done.current) return;
    done.current = true;
    onCommit(v, then);
  };

  if (column.type === "select") {
    return (
      <Select.Root
        items={(column.options ?? []).map((o) => ({ value: o.value, label: o.label }))}
        defaultOpen
        defaultValue={value as string}
        onValueChange={(v) => finish(v)}
        onOpenChange={(open) => {
          if (!open && !done.current) {
            done.current = true;
            onCancel();
          }
        }}
      >
        <Select.Trigger className="flex h-full w-full items-center gap-1.5 bg-[color-mix(in_oklab,var(--surface-1),var(--primary)_8%)] px-3 text-left text-[13px] inset-ring-2 inset-ring-ring outline-none">
          <Select.Value />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner side="bottom" align="start" sideOffset={4} alignItemWithTrigger={false} className="z-50">
            <Select.Popup className={cn(POPUP, "min-w-(--anchor-width) p-1")}>
              <Select.List>
                {(column.options ?? []).map((o) => (
                  <Select.Item key={o.value} value={o.value} className={OPTION}>
                    <Dot color={o.color} />
                    <Select.ItemText className="flex-1 truncate">{o.label}</Select.ItemText>
                    <Select.ItemIndicator className="text-primary">
                      <Icon.check className="size-3.5" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    );
  }

  return (
    <input
      autoFocus
      defaultValue={value === null || value === undefined ? "" : String(value)}
      inputMode={column.type === "number" ? "decimal" : undefined}
      aria-label={column.header}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => finish(parseEdit(e.currentTarget.value, column.type), "stay")}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          finish(parseEdit(e.currentTarget.value, column.type), "stay");
        } else if (e.key === "Tab") {
          e.preventDefault();
          finish(parseEdit(e.currentTarget.value, column.type), "right");
        } else if (e.key === "Escape") {
          e.preventDefault();
          done.current = true;
          onCancel();
        }
      }}
      className={cn(
        "h-full w-full bg-[color-mix(in_oklab,var(--surface-1),var(--primary)_8%)] px-3 text-[13px] text-foreground inset-ring-2 inset-ring-ring outline-none",
        column.type === "number" && "text-right tabular-nums",
      )}
    />
  );
}
