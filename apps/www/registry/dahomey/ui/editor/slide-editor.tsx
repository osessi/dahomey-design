/*
 * Slide editor: a sortable list of slides, a canvas and a form generated from the slide layout's
 * zod schema. A click on a text of the canvas opens its field; limits come from the schema and are
 * counted as you type. Slides are added by layout, duplicated, removed, reordered by drag or
 * keyboard, and presented full screen.
 *
 * The structure (sortable side list, add by layout, edit, present) follows Presenton's presentation
 * editor (github.com/presenton/presenton, servers/nextjs/app/(presentation-generator)/presentation,
 * Apache-2.0, © Presenton). Modified: rewritten without Redux, with schema-driven forms instead of
 * inline Tiptap text, and the Dahomey look.
 */
"use client";

import { Menu } from "@base-ui/react/menu";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, Play, Plus, Trash2, X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { makeId, moveItem } from "@/components/dahomey/editor/editor-core";
import { AREA, FIELD, GHOST, ICON_BUTTON, LABEL, LiveRegion, POPUP_ANIMATED, PRIMARY, SECONDARY, useControllableState } from "@/components/dahomey/editor/editor-ui";
import { PresentationMode } from "@/components/dahomey/editor/presentation-mode";
import { getLayout, layoutDefaults, layoutJsonSchema, SLIDE_LAYOUTS, SlideCanvas, slideIssues, type Slide } from "@/components/dahomey/editor/slide-layouts";

export type { Slide };

export type SlideEditorProps = {
  slides?: Slide[];
  defaultSlides?: Slide[];
  onSlidesChange?: (slides: Slide[]) => void;
  /** The deck's name, shown in the bar. */
  title?: string;
  locale?: "fr" | "en";
  className?: string;
};

const COPY = {
  fr: {
    slides: "Diapositives",
    add: "Ajouter",
    addTitle: "Mise en page",
    present: "Présenter",
    duplicate: "Dupliquer",
    remove: "Supprimer",
    layout: "Mise en page",
    content: "Contenu",
    item: "Élément",
    addItem: "Ajouter",
    removeItem: "Retirer",
    slide: (i: number, title: string) => `Diapositive ${i} : ${title}`,
    count: (n: number) => (n === 1 ? "1 diapositive" : `${n} diapositives`),
    instructions: "Espace pour saisir une diapositive, flèches pour la déplacer, Espace pour la poser, Échap pour annuler. Entrée l'ouvre.",
    picked: (i: number) => `Diapositive ${i} saisie.`,
    over: (i: number) => `Position ${i}.`,
    dropped: (from: number, to: number) => (from === to ? `Diapositive reposée en position ${to}.` : `Diapositive déplacée de la position ${from} à la position ${to}.`),
    cancelled: "Déplacement annulé.",
    added: (name: string) => `Diapositive « ${name} » ajoutée.`,
    removed: "Diapositive supprimée.",
    duplicated: "Diapositive dupliquée.",
    empty: "Aucune diapositive. Ajoutes-en une par sa mise en page.",
    tooLong: (max: number) => `${max} caractères au plus`,
    canvas: "Aperçu de la diapositive. Un clic sur un texte ouvre son champ.",
  },
  en: {
    slides: "Slides",
    add: "Add",
    addTitle: "Layout",
    present: "Present",
    duplicate: "Duplicate",
    remove: "Delete",
    layout: "Layout",
    content: "Content",
    item: "Item",
    addItem: "Add",
    removeItem: "Remove",
    slide: (i: number, title: string) => `Slide ${i}: ${title}`,
    count: (n: number) => (n === 1 ? "1 slide" : `${n} slides`),
    instructions: "Space picks a slide up, arrows move it, Space drops it, Escape cancels. Enter opens it.",
    picked: (i: number) => `Slide ${i} picked up.`,
    over: (i: number) => `Position ${i}.`,
    dropped: (from: number, to: number) => (from === to ? `Slide dropped back at position ${to}.` : `Slide moved from position ${from} to position ${to}.`),
    cancelled: "Move cancelled.",
    added: (name: string) => `Slide “${name}” added.`,
    removed: "Slide deleted.",
    duplicated: "Slide duplicated.",
    empty: "No slides. Add one by its layout.",
    tooLong: (max: number) => `${max} characters at most`,
    canvas: "Slide preview. Click a text to open its field.",
  },
} as const;

const FIELD_LABELS: Record<"fr" | "en", Record<string, string>> = {
  fr: {
    eyebrow: "Accroche", title: "Titre", subtitle: "Sous-titre", author: "Orateur", date: "Date", number: "Numéro", text: "Texte", intro: "Introduction",
    points: "Points", value: "Valeur", label: "Libellé", detail: "Détail", metrics: "Chiffres", quote: "Citation", role: "Source", left: "Colonne de gauche",
    right: "Colonne de droite", heading: "Intitulé", steps: "Étapes", columns: "Colonnes", rows: "Lignes", contact: "Contact",
  },
  en: {
    eyebrow: "Kicker", title: "Title", subtitle: "Subtitle", author: "Speaker", date: "Date", number: "Number", text: "Text", intro: "Introduction",
    points: "Points", value: "Value", label: "Label", detail: "Detail", metrics: "Figures", quote: "Quote", role: "Source", left: "Left column",
    right: "Right column", heading: "Heading", steps: "Steps", columns: "Columns", rows: "Rows", contact: "Contact",
  },
};

/** A new slide of a layout, filled with its defaults. */
export function createSlide(layout: string): Slide {
  return { id: makeId("slide"), layout, data: layoutDefaults(layout) };
}

/** The title a slide is known by: its title, its quote, or its layout's name. */
export function slideTitle(slide: Slide, locale: "fr" | "en" = "fr"): string {
  const d = slide.data as Record<string, unknown>;
  const s = [d.title, d.quote, d.heading].find((v) => typeof v === "string" && v.trim()) as string | undefined;
  return s ?? getLayout(slide.layout)?.name[locale] ?? slide.layout;
}

/** Sets a value at a path in nested objects and arrays, copying along the way. */
export function setIn(target: unknown, path: (string | number)[], value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(target)) {
    const next = [...target];
    next[Number(head)] = setIn(next[Number(head)], rest, value);
    return next;
  }
  const obj = (target && typeof target === "object" ? target : {}) as Record<string, unknown>;
  return { ...obj, [head]: setIn(obj[head as string], rest, value) };
}

/** Keeps the fields two layouts share when a slide changes layout. */
function switchLayout(slide: Slide, layout: string): Slide {
  const defaults = layoutDefaults(layout);
  const data: Record<string, unknown> = { ...defaults };
  for (const [k, v] of Object.entries(slide.data)) if (k in defaults && typeof v === typeof defaults[k] && Array.isArray(v) === Array.isArray(defaults[k]) && typeof v === "string") data[k] = v;
  return { ...slide, layout, data };
}

/* ---------------------------------------------------------------- editor */

/**
 * A slide deck editor: slides in a sortable list, the current one on a canvas, its fields in a
 * form built from its layout's schema, and a button to present.
 */
export function SlideEditor({ title, locale = "fr", className, ...props }: SlideEditorProps) {
  const t = COPY[locale];
  const [slides, setSlides] = useControllableState<Slide[]>(props.slides, props.defaultSlides ?? [], props.onSlidesChange);
  const [currentId, setCurrentId] = React.useState<string | null>(slides[0]?.id ?? null);
  const index = Math.max(0, slides.findIndex((s) => s.id === currentId));
  const current = slides[index] as Slide | undefined;
  const [presenting, setPresenting] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const formId = React.useId();

  const update = (slide: Slide) => setSlides((list) => list.map((s) => (s.id === slide.id ? slide : s)));
  const add = (layout: string) => {
    const slide = createSlide(layout);
    setSlides((list) => [...list.slice(0, index + 1), slide, ...list.slice(index + 1)]);
    setCurrentId(slide.id);
    setMessage(t.added(getLayout(layout)?.name[locale] ?? layout));
  };
  const duplicate = () => {
    if (!current) return;
    const copy = { ...current, id: makeId("slide"), data: structuredClone(current.data) };
    setSlides((list) => [...list.slice(0, index + 1), copy, ...list.slice(index + 1)]);
    setCurrentId(copy.id);
    setMessage(t.duplicated);
  };
  const remove = () => {
    if (!current) return;
    const next = slides[index + 1] ?? slides[index - 1];
    setSlides((list) => list.filter((s) => s.id !== current.id));
    setCurrentId(next?.id ?? null);
    setMessage(t.removed);
  };

  const focusField = (path: string) => {
    const el = document.getElementById(`${formId}-${path.replace(/\./g, "-")}`);
    el?.focus();
    el?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  };

  return (
    <div className={cn("@container grid gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto grid min-w-0">
          {title && <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>}
          <p className="font-mono text-[11.5px] text-muted-foreground tabular-nums">{t.count(slides.length)}</p>
        </div>
        <AddMenu locale={locale} onAdd={add} />
        <button type="button" className={PRIMARY} disabled={slides.length === 0} onClick={() => setPresenting(true)}>
          <Play aria-hidden="true" />
          {t.present}
        </button>
      </div>

      <div className="grid gap-3 @[960px]:grid-cols-[168px_minmax(0,1fr)_300px] @[960px]:items-start">
        <SlideList slides={slides} currentId={current?.id ?? null} onSelect={setCurrentId} onReorder={setSlides} locale={locale} onMessage={setMessage} />

        <div className="order-first min-w-0 @[960px]:order-none">
          {current ? (
            <SlideCanvas
              slide={current}
              index={index}
              total={slides.length}
              label={t.canvas}
              onFieldClick={focusField}
              className="overflow-hidden rounded-xl bg-surface-1 shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_32px_-18px_rgb(0_0_0/0.45)] [&_[data-field]]:cursor-text [&_[data-field]:hover]:outline [&_[data-field]:hover]:outline-2 [&_[data-field]:hover]:outline-offset-4 [&_[data-field]:hover]:outline-[color-mix(in_oklab,var(--primary)_60%,transparent)]"
            />
          ) : (
            <div className="grid aspect-video place-items-center rounded-xl bg-surface-1 px-6 text-center text-[13px] text-muted-foreground">{t.empty}</div>
          )}
        </div>

        {current && (
          <SlideForm key={current.id} slide={current} onChange={update} formId={formId} locale={locale} onDuplicate={duplicate} onRemove={remove} />
        )}
      </div>

      <LiveRegion message={message} />

      <PresentationMode
        open={presenting}
        onOpenChange={setPresenting}
        count={slides.length}
        index={index}
        onIndexChange={(i) => setCurrentId(slides[i]?.id ?? null)}
        titles={slides.map((s) => slideTitle(s, locale))}
        renderSlide={(i) => <SlideCanvas slide={slides[i]} index={i} total={slides.length} className="h-full" />}
        locale={locale}
      />
    </div>
  );
}

/* ------------------------------------------------------------- add menu */

function AddMenu({ locale, onAdd }: { locale: "fr" | "en"; onAdd: (layout: string) => void }) {
  const t = COPY[locale];
  return (
    <Menu.Root>
      <Menu.Trigger className={cn(SECONDARY, "data-popup-open:bg-surface-3")}>
        <Plus aria-hidden="true" />
        {t.add}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className={cn(POPUP_ANIMATED, "max-h-[min(420px,var(--available-height))] w-[300px] overflow-y-auto p-1.5")}>
            <div className={cn(LABEL, "px-2 pt-1 pb-1.5")}>{t.addTitle}</div>
            {SLIDE_LAYOUTS.map((l) => (
              <Menu.Item key={l.id} onClick={() => onAdd(l.id)} className="flex cursor-pointer items-center gap-3 rounded-lg p-1.5 outline-none select-none data-highlighted:bg-surface-2">
                <span aria-hidden="true" className="w-[76px] shrink-0 overflow-hidden rounded-[5px] bg-surface-1 ring-1 ring-border">
                  <SlideCanvas slide={{ id: l.id, layout: l.id, data: layoutDefaults(l.id) }} className="pointer-events-none" />
                </span>
                <span className="grid min-w-0">
                  <span className="truncate text-[13px] font-medium">{l.name[locale]}</span>
                  <span className="truncate text-[11.5px] text-muted-foreground">{l.description[locale]}</span>
                </span>
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

/* ---------------------------------------------------------------- list */

function SlideList({
  slides,
  currentId,
  onSelect,
  onReorder,
  locale,
  onMessage,
}: {
  slides: Slide[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onReorder: (slides: Slide[]) => void;
  locale: "fr" | "en";
  onMessage: (m: string) => void;
}) {
  const t = COPY[locale];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const pos = (id: string | number) => slides.findIndex((s) => s.id === id) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => t.picked(pos(active.id)),
    onDragOver: ({ over }) => (over ? t.over(pos(over.id)) : undefined),
    onDragEnd: ({ active, over }) => (over ? t.dropped(pos(active.id), pos(over.id)) : t.cancelled),
    onDragCancel: () => t.cancelled,
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(moveItem(slides, pos(active.id) - 1, pos(over.id) - 1));
    onMessage("");
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} accessibility={{ announcements, screenReaderInstructions: { draggable: t.instructions } }}>
      <SortableContext items={slides.map((s) => s.id)} strategy={rectSortingStrategy}>
        <ol aria-label={t.slides} className="flex gap-2 overflow-x-auto p-1 pb-2 @[960px]:max-h-[620px] @[960px]:flex-col @[960px]:overflow-x-visible @[960px]:overflow-y-auto">
          {slides.map((s, i) => (
            <SortableThumb key={s.id} slide={s} index={i} total={slides.length} current={s.id === currentId} onSelect={() => onSelect(s.id)} label={t.slide(i + 1, slideTitle(s, locale))} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableThumb({ slide, index, total, current, onSelect, label }: { slide: Slide; index: number; total: number; current: boolean; onSelect: () => void; label: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slide.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cn("relative w-[132px] shrink-0 @[960px]:w-full", isDragging && "z-10")}>
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-current={current ? "true" : undefined}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSelect();
            return;
          }
          listeners?.onKeyDown?.(e);
        }}
        className={cn(
          "group flex w-full cursor-grab touch-none items-start gap-2 rounded-lg p-1.5 text-left transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing motion-reduce:transition-none",
          current && "bg-surface-2",
          isDragging && "bg-surface-3 shadow-[0_12px_28px_-12px_rgb(0_0_0/0.5)]",
        )}
      >
        <span className="sr-only">{label}</span>
        <span aria-hidden="true" className={cn("w-4 shrink-0 pt-0.5 text-right font-mono text-[10.5px] tabular-nums", current ? "text-foreground" : "text-muted-foreground")}>
          {index + 1}
        </span>
        <span aria-hidden="true" className={cn("min-w-0 flex-1 overflow-hidden rounded-[5px] ring-1", current ? "ring-2 ring-primary" : "ring-border")}>
          <SlideCanvas slide={slide} index={index} total={total} className="pointer-events-none" />
        </span>
      </button>
    </li>
  );
}

/* ---------------------------------------------------------------- form */

type JsonSchema = {
  type?: string;
  properties?: Record<string, JsonSchema>;
  items?: JsonSchema;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  description?: string;
};

function emptyOf(schema: JsonSchema | undefined): unknown {
  if (!schema) return "";
  if (schema.type === "object") return Object.fromEntries(Object.entries(schema.properties ?? {}).map(([k, v]) => [k, emptyOf(v)]));
  if (schema.type === "array") return [];
  return "";
}

function SlideForm({
  slide,
  onChange,
  formId,
  locale,
  onDuplicate,
  onRemove,
}: {
  slide: Slide;
  onChange: (slide: Slide) => void;
  formId: string;
  locale: "fr" | "en";
  onDuplicate: () => void;
  onRemove: () => void;
}) {
  const t = COPY[locale];
  const schema = React.useMemo(() => layoutJsonSchema(slide.layout) as JsonSchema | null, [slide.layout]);
  const issues = slideIssues(slide);
  const set = (path: (string | number)[], value: unknown) => onChange({ ...slide, data: setIn(slide.data, path, value) as Record<string, unknown> });
  const ctx: FormCtx = { formId, locale, issues, set };
  return (
    <section aria-label={t.content} className="grid content-start gap-4 rounded-xl bg-surface-1 p-3 @[960px]:max-h-[620px] @[960px]:overflow-y-auto">
      <div className="flex items-end gap-2">
        <div className="grid min-w-0 flex-1 gap-1">
          <label htmlFor={`${formId}-layout`} className={LABEL}>
            {t.layout}
          </label>
          <select id={`${formId}-layout`} value={slide.layout} onChange={(e) => onChange(switchLayout(slide, e.target.value))} className={cn(FIELD, "h-8 cursor-pointer")}>
            {SLIDE_LAYOUTS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name[locale]}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={ICON_BUTTON} onClick={onDuplicate} aria-label={t.duplicate} title={t.duplicate}>
          <Copy />
        </button>
        <button type="button" className={cn(ICON_BUTTON, "hover:bg-[color-mix(in_oklab,var(--destructive)_14%,transparent)] hover:text-destructive")} onClick={onRemove} aria-label={t.remove} title={t.remove}>
          <Trash2 />
        </button>
      </div>
      {schema?.properties &&
        Object.entries(schema.properties).map(([key, s]) => <SchemaField key={key} name={key} schema={s} path={[key]} value={slide.data[key]} ctx={ctx} />)}
    </section>
  );
}

type FormCtx = { formId: string; locale: "fr" | "en"; issues: Record<string, string>; set: (path: (string | number)[], value: unknown) => void };

const fieldId = (ctx: FormCtx, path: (string | number)[]) => `${ctx.formId}-${path.join("-")}`;

function SchemaField({ name, schema, path, value, ctx, label }: { name: string; schema: JsonSchema; path: (string | number)[]; value: unknown; ctx: FormCtx; label?: string }) {
  const t = COPY[ctx.locale];
  const text = label ?? FIELD_LABELS[ctx.locale][name] ?? name;
  const id = fieldId(ctx, path);
  const issue = ctx.issues[path.join(".")];

  if (schema.type === "string") {
    const v = typeof value === "string" ? value : "";
    const max = schema.maxLength;
    const over = max !== undefined && v.length > max;
    const long = (max ?? 0) > 70;
    const Control = long ? "textarea" : "input";
    return (
      <div className="grid gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-[12px] font-medium text-muted-foreground">
            {text}
          </label>
          {max !== undefined && (
            <span className={cn("font-mono text-[10.5px] tabular-nums", over ? "text-destructive" : "text-muted-foreground")} aria-hidden="true">
              {v.length}/{max}
            </span>
          )}
        </div>
        <Control
          id={id}
          value={v}
          rows={long ? 3 : undefined}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => ctx.set(path, e.target.value)}
          aria-invalid={over || issue ? true : undefined}
          aria-describedby={over || issue ? `${id}-issue` : undefined}
          className={long ? cn(AREA, "min-h-[64px]") : FIELD}
        />
        {(over || issue) && (
          <p id={`${id}-issue`} className="text-[11.5px] text-[color-mix(in_oklab,var(--destructive),var(--foreground)_25%)]">
            {over ? t.tooLong(max!) : issue}
          </p>
        )}
      </div>
    );
  }

  if (schema.type === "array") {
    const list = Array.isArray(value) ? value : [];
    const min = schema.minItems ?? 0;
    const max = schema.maxItems ?? 20;
    return (
      <fieldset className="grid gap-2">
        <legend className={cn(LABEL, "mb-1 flex w-full items-center justify-between")}>
          <span>{text}</span>
          <span className="font-mono font-normal tracking-normal tabular-nums normal-case">
            {list.length}/{max}
          </span>
        </legend>
        {list.map((item, i) => (
          <div key={i} className={cn("relative grid gap-2", schema.items?.type === "string" ? "grid-cols-[minmax(0,1fr)_auto] items-end" : "rounded-lg bg-surface-2/60 p-2.5")}>
            <SchemaField name={`${name}.${i}`} schema={schema.items ?? { type: "string" }} path={[...path, i]} value={item} ctx={ctx} label={`${t.item} ${i + 1}`} />
            <button
              type="button"
              disabled={list.length <= min}
              onClick={() => ctx.set(path, list.filter((_, j) => j !== i))}
              aria-label={`${t.removeItem} : ${t.item} ${i + 1}`}
              title={t.removeItem}
              className={cn(ICON_BUTTON, "size-7", schema.items?.type === "string" ? "mb-1" : "absolute top-1.5 right-1.5")}
            >
              <X />
            </button>
          </div>
        ))}
        <button type="button" disabled={list.length >= max} onClick={() => ctx.set(path, [...list, emptyOf(schema.items)])} className={cn(GHOST, "h-7 justify-start px-1.5 text-[12px]")}>
          <Plus aria-hidden="true" />
          {t.addItem}
        </button>
      </fieldset>
    );
  }

  if (schema.type === "object") {
    const obj = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    const nested = path.length > 1 && typeof path[path.length - 1] === "number";
    const inner = Object.entries(schema.properties ?? {}).map(([k, s]) => <SchemaField key={k} name={k} schema={s} path={[...path, k]} value={obj[k]} ctx={ctx} />);
    if (nested) return <div className="grid gap-2 pr-7">{inner}</div>;
    return (
      <fieldset className="grid gap-2">
        <legend className={cn(LABEL, "mb-1")}>{text}</legend>
        {inner}
      </fieldset>
    );
  }

  return null;
}
