/*
 * A kanban board. Cards move within a column and across columns by drag (mouse, touch after a
 * short press, or keyboard from the card's handle: Space, arrows, Space), or from the card's
 * « Move to » menu. While a card travels, each column says whether it takes it: the column
 * under the card reads « Drop in Review » or why it refuses (its limit is reached, a rule of
 * yours says no) and the columns that refuse fade back. Columns fold to a narrow strip and
 * still take drops; each one has a quick add at its foot. Every move is announced.
 *
 * Built on @dnd-kit (MIT). Drag guarding, column drop states and keyboard announcements follow
 * the house SortableBoard pattern.
 */
"use client";

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as React from "react";
import { cn } from "@/lib/utils";
import { columnItems, dueState, formatDay, hasRoom, makeId, moveItem, todayIso, type BoardItem, type IssuePriority, type WorkLocale } from "@/components/dahomey/work/work-core";
import { Avatar, FIELD, FOCUS, GHOST, ICON_BUTTON, Icon, ink, LiveRegion, PickMenu, PriorityIcon, PRIMARY, useControllableState, useReducedMotion } from "@/components/dahomey/work/work-ui";

/* ---------------------------------------------------------------- types */

export type KanbanColumn = {
  id: string;
  title: string;
  /** A colour for the column's dot (a CSS colour or variable). */
  color?: string;
  /** Most cards the column may hold (work-in-progress limit). */
  limit?: number;
};

/** The card the board draws when you give no `renderCard`. */
export type KanbanCardData = BoardItem & {
  title: string;
  /** A short reference shown in mono (« DAH-12 »). */
  ref?: string;
  tags?: { label: string; color?: string }[];
  assignee?: { name: string; avatar?: string };
  /** YYYY-MM-DD. */
  due?: string;
  priority?: IssuePriority;
};

export type KanbanLabels = {
  board: string;
  instructions: string;
  handle: (card: string) => string;
  moveTo: string;
  moveMenu: (card: string) => string;
  dropIn: (column: string) => string;
  full: (limit: number) => string;
  refused: string;
  count: (n: number, limit?: number) => string;
  collapse: (column: string) => string;
  expand: (column: string) => string;
  add: string;
  addIn: (column: string) => string;
  addPlaceholder: string;
  addConfirm: string;
  cancel: string;
  empty: string;
  open: (card: string) => string;
  announce: {
    start: (card: string, column: string) => string;
    over: (card: string, column: string, position: number, total: number) => string;
    overRefused: (card: string, column: string, reason: string) => string;
    drop: (card: string, column: string, position: number) => string;
    cancel: (card: string) => string;
    added: (card: string, column: string) => string;
  };
};

const LABELS: Record<WorkLocale, KanbanLabels> = {
  fr: {
    board: "Tableau",
    instructions: "Pour déplacer une carte, place-toi sur sa poignée, appuie sur Espace, déplace-la avec les flèches, puis appuie sur Espace pour la poser ou Échap pour annuler.",
    handle: (c) => `Déplacer « ${c} »`,
    moveTo: "Déplacer vers",
    moveMenu: (c) => `Déplacer « ${c} » vers une autre colonne`,
    dropIn: (c) => `Déposer dans « ${c} »`,
    full: (l) => `Limite de ${l} atteinte`,
    refused: "Cette carte ne peut pas aller ici",
    count: (n, l) => (l === undefined ? `${n} carte${n > 1 ? "s" : ""}` : `${n} sur ${l} cartes`),
    collapse: (c) => `Replier « ${c} »`,
    expand: (c) => `Déplier « ${c} »`,
    add: "Ajouter une carte",
    addIn: (c) => `Ajouter une carte dans « ${c} »`,
    addPlaceholder: "Titre de la carte",
    addConfirm: "Ajouter",
    cancel: "Annuler",
    empty: "Dépose une carte ici",
    open: (c) => `Ouvrir « ${c} »`,
    announce: {
      start: (c, col) => `« ${c} » saisie dans ${col}.`,
      over: (c, col, p, t) => `« ${c} » au-dessus de ${col}, position ${p} sur ${t}.`,
      overRefused: (c, col, r) => `« ${c} » au-dessus de ${col} : ${r}.`,
      drop: (c, col, p) => `« ${c} » posée dans ${col}, position ${p}.`,
      cancel: (c) => `Déplacement de « ${c} » annulé.`,
      added: (c, col) => `« ${c} » ajoutée dans ${col}.`,
    },
  },
  en: {
    board: "Board",
    instructions: "To move a card, focus its handle, press Space, move it with the arrow keys, then press Space to drop it or Escape to cancel.",
    handle: (c) => `Move “${c}”`,
    moveTo: "Move to",
    moveMenu: (c) => `Move “${c}” to another column`,
    dropIn: (c) => `Drop in “${c}”`,
    full: (l) => `Limit of ${l} reached`,
    refused: "This card cannot go here",
    count: (n, l) => (l === undefined ? `${n} card${n === 1 ? "" : "s"}` : `${n} of ${l} cards`),
    collapse: (c) => `Collapse “${c}”`,
    expand: (c) => `Expand “${c}”`,
    add: "Add a card",
    addIn: (c) => `Add a card to “${c}”`,
    addPlaceholder: "Card title",
    addConfirm: "Add",
    cancel: "Cancel",
    empty: "Drop a card here",
    open: (c) => `Open “${c}”`,
    announce: {
      start: (c, col) => `Picked up “${c}” in ${col}.`,
      over: (c, col, p, t) => `“${c}” is over ${col}, position ${p} of ${t}.`,
      overRefused: (c, col, r) => `“${c}” is over ${col}: ${r}.`,
      drop: (c, col, p) => `“${c}” dropped in ${col}, position ${p}.`,
      cancel: (c) => `Moving “${c}” was cancelled.`,
      added: (c, col) => `Added “${c}” to ${col}.`,
    },
  },
};

export type KanbanProps<T extends BoardItem> = {
  columns: KanbanColumn[];
  items?: T[];
  defaultItems?: T[];
  onItemsChange?: (items: T[]) => void;
  /** Draws a card's content; the board draws the default card for KanbanCardData. */
  renderCard?: (item: T) => React.ReactNode;
  /** The card's name for assistive tech (its title by default). */
  getItemLabel?: (item: T) => string;
  /** Your rule: true lets the card in, false or a reason refuses it. */
  canMove?: (item: T, to: string, from: string) => boolean | string;
  /** Called after a card lands, with its column and position in it. */
  onMove?: (item: T, column: string, index: number) => void;
  /** Builds the card a quick add creates; return null to refuse. Without it, a card { id, column, title } is made. */
  onQuickAdd?: (column: string, title: string) => T | null | void;
  /** Hide the quick add. */
  quickAdd?: boolean;
  /** Opens a card (its title becomes a button). */
  onOpen?: (item: T) => void;
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  /** YYYY-MM-DD used to colour due dates (today in the visitor's zone by default). */
  today?: string;
  locale?: WorkLocale;
  labels?: Partial<KanbanLabels>;
  /** The board's accessible name. */
  label?: string;
  className?: string;
};

/* ------------------------------------------------------------- sensors */

/** Drags never start from a field, a menu or anything marked data-no-drag. */
const NO_DRAG = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-no-drag]';
const mayStartDrag = (target: EventTarget | null) => !(target instanceof Element) || target.closest(NO_DRAG) === null;

class GuardedMouseSensor extends MouseSensor {
  static activators = [{ eventName: "onMouseDown" as const, handler: ({ nativeEvent }: React.MouseEvent) => nativeEvent.button === 0 && mayStartDrag(nativeEvent.target) }];
}
class GuardedTouchSensor extends TouchSensor {
  static activators = [{ eventName: "onTouchStart" as const, handler: ({ nativeEvent }: React.TouchEvent) => nativeEvent.touches.length <= 1 && mayStartDrag(nativeEvent.target) }];
}

const COLUMN = "column:";

/* ---------------------------------------------------------------- board */

type DropState = "idle" | "home" | "target" | "ready" | "blocked";

export function Kanban<T extends BoardItem>({
  columns,
  items: itemsProp,
  defaultItems = [],
  onItemsChange,
  renderCard,
  getItemLabel,
  canMove,
  onMove,
  onQuickAdd,
  quickAdd = true,
  onOpen,
  collapsed: collapsedProp,
  defaultCollapsed = [],
  onCollapsedChange,
  today: todayProp,
  locale = "fr",
  labels: labelsProp,
  label,
  className,
}: KanbanProps<T>) {
  const labels = { ...LABELS[locale], ...labelsProp, announce: { ...LABELS[locale].announce, ...labelsProp?.announce } };
  const [items, setItems] = useControllableState(itemsProp, defaultItems, onItemsChange);
  const [collapsed, setCollapsed] = useControllableState(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [draft, setDraft] = React.useState<T[] | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [overColumn, setOverColumn] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  // The column the dragged card came from (null when nothing is dragged).
  const [home, setHome] = React.useState<string | null>(null);
  const reduced = useReducedMotion();
  const today = todayProp ?? todayIso();

  const board = draft ?? items;
  const nameOf = React.useCallback((item: T | undefined) => (item ? (getItemLabel?.(item) ?? String((item as unknown as KanbanCardData).title ?? item.id)) : ""), [getItemLabel]);
  const columnTitle = React.useCallback((id: string | null) => columns.find((c) => c.id === id)?.title ?? "", [columns]);
  const find = (id: string, list: T[] = board) => list.find((i) => i.id === id);
  const columnOf = (id: string | number, list: T[] = board): string | null => {
    const s = String(id);
    return s.startsWith(COLUMN) ? s.slice(COLUMN.length) : (find(s, list)?.column ?? null);
  };

  /** True when the card may land in the column, else the reason it may not. */
  const verdict = (item: T | undefined, to: string, list: T[]): true | string => {
    if (!item) return labels.refused;
    const from = home ?? item.column;
    if (to === from) return true;
    const column = columns.find((c) => c.id === to);
    if (!column) return labels.refused;
    if (!hasRoom(list, column, item.id)) return labels.full(column.limit!);
    const rule = canMove?.(item, to, from) ?? true;
    return rule === true ? true : typeof rule === "string" ? rule : labels.refused;
  };

  const sensors = useSensors(
    useSensor(GuardedMouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(GuardedTouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const reset = () => {
    setDraft(null);
    setActiveId(null);
    setOverColumn(null);
    setHome(null);
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    const item = find(String(active.id), items);
    setHome(item?.column ?? null);
    setDraft(items);
    setActiveId(String(active.id));
    setOverColumn(item?.column ?? null);
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !draft) return;
    const id = String(active.id);
    const to = columnOf(over.id, draft);
    const from = columnOf(id, draft);
    if (!to || !from) return;
    setOverColumn(to);
    if (to === from) return;
    if (verdict(find(id, draft), to, draft) !== true) return;
    const target = columnItems(draft, to);
    const overIndex = target.findIndex((i) => i.id === String(over.id));
    const translated = active.rect.current.translated;
    const below = translated && over.rect ? translated.top > over.rect.top + over.rect.height / 2 : false;
    const index = overIndex < 0 ? target.length : overIndex + (below ? 1 : 0);
    setDraft(moveItem(draft, id, to, index));
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id);
    const list = draft ?? items;
    const from = home;
    const to = over ? columnOf(over.id, list) : null;
    if (!over || !to || verdict(find(id, list), to, list) !== true) {
      reset();
      return;
    }
    let next = columnOf(id, list) === to ? list : moveItem(list, id, to, columnItems(list, to).length);
    const target = columnItems(next, to);
    const oldIndex = target.findIndex((i) => i.id === id);
    const overIndex = target.findIndex((i) => i.id === String(over.id));
    if (overIndex >= 0 && overIndex !== oldIndex) next = moveItem(next, id, to, overIndex);
    const finalIndex = columnItems(next, to).findIndex((i) => i.id === id);
    const before = columnItems(items, from ?? to).findIndex((i) => i.id === id);
    reset();
    if (to === from && finalIndex === before) return;
    setItems(next);
    const moved = find(id, next);
    if (moved) onMove?.(moved, to, finalIndex);
  };

  const moveWithMenu = (item: T, to: string) => {
    if (to === item.column || verdict(item, to, items) !== true) return;
    const next = moveItem(items, item.id, to, columnItems(items, to).length);
    setItems(next);
    const position = columnItems(next, to).length;
    setMessage(labels.announce.drop(nameOf(item), columnTitle(to), position));
    onMove?.({ ...item, column: to } as T, to, position - 1);
  };

  const addCard = (column: string, title: string) => {
    const made = onQuickAdd ? onQuickAdd(column, title) : ({ id: makeId("card"), column, title } as unknown as T);
    if (!made) return false;
    setItems((prev) => [...prev, { ...made, column } as T]);
    setMessage(labels.announce.added(title, columnTitle(column)));
    return true;
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => labels.announce.start(nameOf(find(String(active.id))), columnTitle(home)),
    onDragOver: ({ active, over }) => {
      if (!over) return undefined;
      const item = find(String(active.id));
      const to = columnOf(over.id);
      if (!to) return undefined;
      const v = verdict(item, to, board);
      if (v !== true) return labels.announce.overRefused(nameOf(item), columnTitle(to), v);
      const list = columnItems(board, to);
      const at = list.findIndex((i) => i.id === String(over.id));
      return labels.announce.over(nameOf(item), columnTitle(to), (at < 0 ? list.length : at) + 1, Math.max(list.length, 1));
    },
    onDragEnd: ({ active, over }) => {
      const item = find(String(active.id));
      const to = over ? columnOf(over.id) : null;
      if (!to || verdict(item, to, board) !== true) return labels.announce.cancel(nameOf(item));
      const at = columnItems(board, to).findIndex((i) => i.id === String(active.id));
      return labels.announce.drop(nameOf(item), columnTitle(to), at + 1);
    },
    onDragCancel: ({ active }) => labels.announce.cancel(nameOf(find(String(active.id)))),
  };

  const active = activeId ? find(activeId) : undefined;
  const draw = (item: T) => (renderCard ? renderCard(item) : <KanbanCardBody item={item as unknown as KanbanCardData} today={today} locale={locale} />);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={reset}
      accessibility={{ announcements, screenReaderInstructions: { draggable: labels.instructions } }}
    >
      <div
        role="group"
        aria-label={label ?? labels.board}
        data-dragging={activeId ? "" : undefined}
        className={cn("flex min-w-0 items-start gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:thin]", activeId && "cursor-grabbing select-none", className)}
      >
        {columns.map((column) => {
          const list = columnItems(board, column.id);
          const dragging = activeId !== null;
          const v = dragging ? verdict(active, column.id, board) : true;
          const state: DropState = !dragging ? "idle" : home === column.id && overColumn === column.id ? "home" : v !== true ? "blocked" : overColumn === column.id ? "target" : "ready";
          const options = columns.filter((c) => c.id !== column.id).map((c) => ({ value: c.id, label: c.title }));
          return (
            <Column
              key={column.id}
              column={column}
              count={list.length}
              state={state}
              reason={typeof v === "string" ? v : null}
              collapsed={collapsed.includes(column.id)}
              onToggle={() => setCollapsed((prev) => (prev.includes(column.id) ? prev.filter((c) => c !== column.id) : [...prev, column.id]))}
              labels={labels}
              quickAdd={quickAdd}
              full={!hasRoom(board, column)}
              onAdd={(title) => addCard(column.id, title)}
            >
              <SortableContext id={column.id} items={list.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                {list.map((item) => (
                  <SortableCard
                    key={item.id}
                    id={item.id}
                    column={column.id}
                    name={nameOf(item)}
                    labels={labels}
                    onOpen={onOpen ? () => onOpen(item) : undefined}
                    moveOptions={options.filter((o) => verdict(item, o.value, items) === true)}
                    onMoveTo={(to) => moveWithMenu(item, to)}
                  >
                    {draw(item)}
                  </SortableCard>
                ))}
              </SortableContext>
            </Column>
          );
        })}
      </div>
      <DragOverlay dropAnimation={reduced ? null : { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" }}>
        {active ? (
          <div className={cn("cursor-grabbing rounded-lg bg-surface-2 shadow-[0_18px_36px_-14px_rgb(0_0_0/0.55)] ring-1 ring-border", !reduced && "rotate-[1.5deg] scale-[1.02]")}>
            <div className="p-3">{draw(active)}</div>
          </div>
        ) : null}
      </DragOverlay>
      <LiveRegion message={message} />
    </DndContext>
  );
}

/* --------------------------------------------------------------- column */

function Column({
  column,
  count,
  state,
  reason,
  collapsed,
  onToggle,
  labels,
  quickAdd,
  full,
  onAdd,
  children,
}: {
  column: KanbanColumn;
  count: number;
  state: DropState;
  reason: string | null;
  collapsed: boolean;
  onToggle: () => void;
  labels: KanbanLabels;
  quickAdd: boolean;
  full: boolean;
  onAdd: (title: string) => boolean;
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({ id: `${COLUMN}${column.id}`, data: { column: column.id } });
  const headingId = React.useId();
  const dot = column.color ?? "var(--muted-foreground)";
  const counter = (
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums" aria-label={labels.count(count, column.limit)}>
      {column.limit === undefined ? count : `${count}/${column.limit}`}
    </span>
  );

  if (collapsed) {
    return (
      <section
        ref={setNodeRef}
        aria-labelledby={headingId}
        data-drop={state}
        className={cn(
          "flex w-11 shrink-0 flex-col items-center gap-2 self-stretch rounded-xl bg-surface-1 py-2 transition-[background-color,opacity,box-shadow] duration-150 motion-reduce:transition-none",
          state === "target" && "bg-surface-2 shadow-[inset_0_0_0_1.5px_var(--primary)]",
          state === "blocked" && "opacity-45",
        )}
      >
        <button type="button" onClick={onToggle} aria-label={labels.expand(column.title)} aria-expanded={false} className={ICON_BUTTON}>
          <Icon.expand />
        </button>
        <span className="size-2 rounded-full" style={{ background: dot }} aria-hidden="true" />
        <h3 id={headingId} className="text-[13px] font-semibold whitespace-nowrap [writing-mode:vertical-rl]">
          {column.title}
        </h3>
        {counter}
      </section>
    );
  }

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      data-drop={state}
      className={cn(
        "relative flex w-[272px] shrink-0 flex-col rounded-xl bg-surface-1 transition-[background-color,opacity,box-shadow] duration-150 motion-reduce:transition-none",
        state === "target" && "bg-[color-mix(in_oklab,var(--surface-1),var(--primary)_5%)] shadow-[inset_0_0_0_1.5px_var(--primary)]",
        state === "blocked" && "opacity-45",
      )}
    >
      <header className="flex h-11 items-center gap-2 pr-1.5 pl-3.5">
        <span className="size-2 shrink-0 rounded-full" style={{ background: dot }} aria-hidden="true" />
        <h3 id={headingId} className="min-w-0 truncate text-[13px] font-semibold tracking-[-0.005em]">
          {column.title}
        </h3>
        {counter}
        <span className="flex-1" />
        <button type="button" onClick={onToggle} aria-label={labels.collapse(column.title)} aria-expanded className={cn(ICON_BUTTON, "size-7")}>
          <Icon.collapse className="size-3.5" />
        </button>
      </header>
      {(state === "target" || (state === "blocked" && reason)) && (
        <p
          aria-hidden="true"
          className={cn("mx-2 mb-1 flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium", state === "target" ? "bg-[color-mix(in_oklab,var(--primary)_14%,transparent)]" : "bg-surface-2 text-muted-foreground")}
          style={state === "target" ? { color: ink("var(--primary)") } : undefined}
        >
          {state === "target" ? <Icon.arrowRight className="size-3.5" /> : <Icon.ban className="size-3.5" />}
          <span className="truncate">{state === "target" ? labels.dropIn(column.title) : reason}</span>
        </p>
      )}
      <ul aria-label={column.title} className="grid min-h-16 content-start gap-2 px-2 pb-2">
        {children}
        {count === 0 && (
          <li aria-hidden="true" className="grid h-16 place-items-center rounded-lg text-[12px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] [border-style:dashed]">
            {labels.empty}
          </li>
        )}
      </ul>
      {quickAdd && <QuickAdd column={column} labels={labels} full={full} onAdd={onAdd} />}
    </section>
  );
}

function QuickAdd({ column, labels, full, onAdd }: { column: KanbanColumn; labels: KanbanLabels; full: boolean; onAdd: (title: string) => boolean }) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const trigger = React.useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    setTitle("");
    requestAnimationFrame(() => trigger.current?.focus());
  };
  if (!open)
    return (
      <div className="px-2 pb-2">
        <button
          ref={trigger}
          type="button"
          disabled={full}
          title={full && column.limit !== undefined ? labels.full(column.limit) : undefined}
          onClick={() => setOpen(true)}
          aria-label={labels.addIn(column.title)}
          className={cn(GHOST, "h-8 w-full justify-start gap-2 text-[12.5px]")}
        >
          <Icon.plus className="size-3.5" />
          {labels.add}
        </button>
      </div>
    );
  return (
    <form
      className="grid gap-2 px-2 pb-2"
      data-no-drag=""
      onSubmit={(e) => {
        e.preventDefault();
        const t = title.trim();
        if (!t) return;
        if (onAdd(t)) setTitle("");
      }}
    >
      <textarea
        autoFocus
        rows={2}
        value={title}
        maxLength={240}
        aria-label={labels.addIn(column.title)}
        placeholder={labels.addPlaceholder}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          } else if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
        className={cn(FIELD, "h-auto resize-none bg-surface-2 py-2 leading-snug")}
      />
      <div className="flex gap-1.5">
        <button type="submit" disabled={!title.trim() || full} className={cn(PRIMARY, "h-7 px-2.5 text-[12px]")}>
          {labels.addConfirm}
        </button>
        <button type="button" onClick={close} className={cn(GHOST, "h-7 text-[12px]")}>
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}

/* ----------------------------------------------------------------- card */

function SortableCard({
  id,
  column,
  name,
  labels,
  onOpen,
  moveOptions,
  onMoveTo,
  children,
}: {
  id: string;
  column: string;
  name: string;
  labels: KanbanLabels;
  onOpen?: () => void;
  moveOptions: { value: string; label: string }[];
  onMoveTo: (column: string) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, transform, transition, isDragging } = useSortable({ id, data: { column } });
  const { onMouseDown, onTouchStart, onKeyDown } = (listeners ?? {}) as Record<string, React.EventHandler<React.SyntheticEvent>>;
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      data-dragging={isDragging ? "" : undefined}
      className={cn(
        "group/card relative min-w-0 cursor-grab touch-manipulation rounded-lg bg-surface-2 p-3 transition-[background-color,box-shadow] duration-150 hover:bg-surface-3 motion-reduce:transition-none",
        "has-[[data-handle]:focus-visible]:ring-2 has-[[data-handle]:focus-visible]:ring-ring",
        isDragging && "bg-transparent shadow-[inset_0_0_0_1.5px_var(--border)] [&>*]:opacity-0",
      )}
    >
      <div className="absolute top-1.5 right-1.5 z-[1] flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-focus-within/card:opacity-100 group-hover/card:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
        {moveOptions.length > 0 && (
          <span data-no-drag="">
            <PickMenu value="" options={moveOptions} onValueChange={onMoveTo} label={labels.moveMenu(name)} title={labels.moveTo} align="end" triggerClassName={cn(ICON_BUTTON, "size-6 bg-surface-3/80")}>
              <Icon.more className="size-3.5" />
            </PickMenu>
          </span>
        )}
        <button
          ref={setActivatorNodeRef}
          type="button"
          data-handle=""
          {...attributes}
          aria-roledescription={undefined}
          aria-label={labels.handle(name)}
          onKeyDown={onKeyDown}
          className={cn(ICON_BUTTON, "size-6 cursor-grab bg-surface-3/80 active:cursor-grabbing")}
        >
          <Icon.grip className="size-3.5" />
        </button>
      </div>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={labels.open(name)} className={cn(FOCUS, "block w-full cursor-pointer rounded-[4px] text-left")}>
          {children}
        </button>
      ) : (
        children
      )}
    </li>
  );
}

const PRIORITY_TEXT: Record<WorkLocale, Record<IssuePriority, string>> = {
  fr: { urgent: "Urgente", high: "Haute", medium: "Moyenne", low: "Basse", none: "Sans priorité" },
  en: { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" },
};

/** The default card: reference and priority, title, tags, due date and assignee. */
export function KanbanCardBody({ item, today, locale = "fr" }: { item: KanbanCardData; today?: string; locale?: WorkLocale }) {
  const due = dueState(item.due, today ?? todayIso());
  const dueColor = due === "overdue" ? "var(--destructive)" : due === "today" || due === "soon" ? "var(--primary)" : undefined;
  return (
    <span className="grid gap-2 text-left">
      {(item.ref || item.priority) && (
        <span className="flex h-4 items-center gap-1.5 pr-14">
          {item.priority && item.priority !== "none" && (
            <span title={PRIORITY_TEXT[locale][item.priority]}>
              <PriorityIcon priority={item.priority} />
              <span className="sr-only">{PRIORITY_TEXT[locale][item.priority]}</span>
            </span>
          )}
          {item.ref && <span className="font-mono text-[11px] text-muted-foreground">{item.ref}</span>}
        </span>
      )}
      <span className={cn("block text-[13px] leading-snug font-medium text-pretty text-foreground", !item.ref && !item.priority && "pr-14")}>{item.title}</span>
      {item.tags && item.tags.length > 0 && (
        <span className="flex flex-wrap gap-1">
          {item.tags.map((t) => (
            <span key={t.label} className="inline-flex h-5 items-center gap-1 rounded-full bg-surface-1 px-2 text-[11px] font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full" style={{ background: t.color ?? "var(--muted-foreground)" }} aria-hidden="true" />
              {t.label}
            </span>
          ))}
        </span>
      )}
      {(item.due || item.assignee) && (
        <span className="flex items-center justify-between gap-2">
          {item.due ? (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground tabular-nums" style={dueColor ? { color: ink(dueColor, 25) } : undefined}>
              <Icon.calendar className="size-3.5" />
              {formatDay(item.due, locale).replace(/\s?\d{4}$/, "")}
            </span>
          ) : (
            <span />
          )}
          {item.assignee && (
            <span title={item.assignee.name} className="inline-flex">
              <Avatar name={item.assignee.name} src={item.assignee.avatar} size={20} />
              <span className="sr-only">{item.assignee.name}</span>
            </span>
          )}
        </span>
      )}
    </span>
  );
}
