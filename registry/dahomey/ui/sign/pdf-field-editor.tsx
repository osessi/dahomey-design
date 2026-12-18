"use client";

/*
 * Place fields on a PDF: pick a recipient (each has its colour), then drag a field
 * type onto a page, or pick it and click where it goes. Fields move and resize
 * inside their page, get duplicated, reassigned or removed from a small toolbar,
 * and everything works from the keyboard too.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { FieldFace, fieldColors } from "./field-face";
import { PdfViewer, type PdfPage, type PdfSource, type PdfViewerHandle } from "./pdf-viewer";
import {
  clampRect,
  defaultFieldRect,
  FIELD_KINDS,
  FIELD_LABELS,
  FIELD_SIZES,
  initialsOf,
  inkOn,
  isRequired,
  minFieldRect,
  recipientTone,
  uid,
  type FieldKind,
  type Recipient,
  type Rect,
  type SignField,
} from "./sign-core";
import { SignIcon } from "./sign-icons";

export type PdfFieldEditorProps = {
  src: PdfSource | null | undefined;
  name?: string;
  recipients: Recipient[];
  fields: SignField[];
  onFieldsChange: (fields: SignField[]) => void;
  /** Field types offered in the palette. */
  kinds?: readonly FieldKind[];
  workerSrc?: string;
  className?: string;
  viewportClassName?: string;
};

type Drag = { kind: FieldKind; x: number; y: number; over: boolean };
const HANDLES = ["nw", "ne", "sw", "se"] as const;
type Handle = (typeof HANDLES)[number];

/** Recipients who get fields: everyone but viewers and people in copy. */
const fillable = (recipients: Recipient[]) => recipients.filter((r) => r.role === "signer" || r.role === "approver");

export function PdfFieldEditor({ src, name, recipients, fields, onFieldsChange, kinds = FIELD_KINDS, workerSrc, className, viewportClassName }: PdfFieldEditorProps) {
  const people = fillable(recipients);
  const [chosenId, setActiveId] = React.useState(people[0]?.id ?? "");
  // The chosen recipient, or the first one if they were removed.
  const activeId = people.some((p) => p.id === chosenId) ? chosenId : (people[0]?.id ?? "");
  const [selected, setSelected] = React.useState<string | null>(null);
  const [armed, setArmed] = React.useState<FieldKind | null>(null);
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const pages = React.useRef<PdfPage[]>([]);
  const [scale, setScale] = React.useState(1);
  const viewer = React.useRef<PdfViewerHandle>(null);
  const currentPage = React.useRef(0);
  const fieldsRef = React.useRef(fields);
  React.useLayoutEffect(() => {
    fieldsRef.current = fields;
  }, [fields]);

  const toneOf = React.useCallback((id: string) => recipientTone(Math.max(0, recipients.findIndex((r) => r.id === id))), [recipients]);
  const nameOf = (id: string) => recipients.find((r) => r.id === id)?.name ?? "—";

  const update = React.useCallback((id: string, patch: Partial<SignField>) => onFieldsChange(fieldsRef.current.map((f) => (f.id === id ? { ...f, ...patch } : f))), [onFieldsChange]);

  const add = React.useCallback(
    (kind: FieldKind, page: number, center: { x: number; y: number }) => {
      const p = pages.current[page];
      if (!p || !activeId) return;
      const field: SignField = { id: uid("f"), kind, page, rect: defaultFieldRect(kind, center, { width: p.width, height: p.height }), recipientId: activeId };
      onFieldsChange([...fieldsRef.current, field]);
      setSelected(field.id);
      setAnnounce(`${FIELD_LABELS[kind]} ajouté page ${page + 1} pour ${nameOf(activeId)}.`);
      return field;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeId, onFieldsChange],
  );

  const remove = (id: string) => {
    const f = fieldsRef.current.find((x) => x.id === id);
    onFieldsChange(fieldsRef.current.filter((x) => x.id !== id));
    setSelected(null);
    if (f) setAnnounce(`${FIELD_LABELS[f.kind]} retiré.`);
  };

  const duplicate = (id: string) => {
    const f = fieldsRef.current.find((x) => x.id === id);
    if (!f) return;
    const copy = { ...f, id: uid("f"), rect: clampRect({ ...f.rect, x: f.rect.x + 0.025, y: f.rect.y + 0.025 }) };
    onFieldsChange([...fieldsRef.current, copy]);
    setSelected(copy.id);
    setAnnounce(`${FIELD_LABELS[f.kind]} dupliqué.`);
  };

  // Dragging a field type from the palette.
  React.useEffect(() => {
    if (!drag) return;
    const layerAt = (x: number, y: number) => document.elementsFromPoint(x, y).find((el) => el instanceof HTMLElement && el.dataset.pageLayer !== undefined) as HTMLElement | undefined;
    const move = (e: PointerEvent) => setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY, over: Boolean(layerAt(e.clientX, e.clientY)) } : d));
    const up = (e: PointerEvent) => {
      const layer = layerAt(e.clientX, e.clientY);
      if (layer) {
        const r = layer.getBoundingClientRect();
        add(drag.kind, Number(layer.dataset.pageLayer), { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
        setArmed(null);
      }
      setDrag(null);
    };
    const cancel = (e: KeyboardEvent) => e.key === "Escape" && setDrag(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", cancel);
    };
  }, [drag?.kind, add]); // eslint-disable-line react-hooks/exhaustive-deps

  const startPaletteDrag = (kind: FieldKind) => (e: React.PointerEvent) => {
    if (e.button !== 0 || e.pointerType === "touch") return; // touch: tap to arm, then tap the page
    const x0 = e.clientX;
    const y0 = e.clientY;
    const onMove = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
        cleanup();
        setDrag({ kind, x: ev.clientX, y: ev.clientY, over: false });
      }
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
  };

  /** Keyboard (and armed) placement: centre of the page in view. */
  const placeFromPalette = (kind: FieldKind) => {
    if (armed === kind) return setArmed(null);
    setArmed(kind);
    setAnnounce(`${FIELD_LABELS[kind]} prêt : cliquez sur la page pour le poser, ou appuyez sur Entrée pour le poser au centre.`);
  };

  const counts = (id: string) => fields.filter((f) => f.recipientId === id).length;
  const activeTone = toneOf(activeId);

  return (
    <div data-slot="pdf-field-editor" className={cn("@container", className)}>
      <div className="grid gap-2 @3xl:grid-cols-[212px_minmax(0,1fr)]">
      <aside aria-label="Palette de champs" className="grid content-start gap-4 rounded-xl bg-surface-1 p-3 @lg:grid-cols-2 @3xl:grid-cols-1">
        <section>
          <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">Destinataire</p>
          <div role="radiogroup" aria-label="Destinataire des champs" className="grid gap-px">
            {people.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={activeId === r.id}
                onClick={() => setActiveId(r.id)}
                className="flex h-9 items-center gap-2 rounded-md px-2 text-left text-[13px] text-muted-foreground transition-colors outline-none hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-surface-2 aria-checked:text-foreground"
              >
                <span className="grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-semibold text-white" style={{ background: toneOf(r.id), ...inkOn(toneOf(r.id)) }}>
                  {initialsOf(r.name)}
                </span>
                <span className="min-w-0 flex-1 truncate">{r.name || r.email}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">{counts(r.id)}</span>
              </button>
            ))}
            {people.length === 0 && <p className="px-2 text-[13px] text-muted-foreground">Ajoutez d&apos;abord un signataire.</p>}
          </div>
        </section>
        <section>
          <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-[0.05em] text-muted-foreground uppercase">Champs</p>
          <ul className="grid grid-cols-2 gap-1.5 @3xl:grid-cols-1" aria-label="Types de champ">
            {kinds.map((kind) => (
              <li key={kind}>
                <button
                  type="button"
                  aria-pressed={armed === kind}
                  disabled={!activeId}
                  onPointerDown={startPaletteDrag(kind)}
                  onClick={() => placeFromPalette(kind)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && armed === kind) {
                      e.preventDefault();
                      const f = add(kind, currentPage.current, { x: 0.5, y: 0.5 });
                      setArmed(null);
                      if (f) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-field-id="${f.id}"]`)?.focus());
                    }
                  }}
                  data-testid={`palette-${kind}`}
                  style={fieldColors(activeTone)}
                  className="flex h-9 w-full cursor-grab touch-none items-center gap-2 rounded-md bg-surface-2 px-2.5 text-[13px] font-medium transition-colors outline-none select-none hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:opacity-50 aria-pressed:bg-[color-mix(in_srgb,var(--field-tone)_22%,var(--surface-2))]"
                >
                  <span className="grid size-5 place-items-center rounded-[5px] text-(--field-tone)">
                    <SignIcon name={kind === "signature" ? "signature" : kind === "initials" ? "initials" : kind === "date" ? "date" : kind === "text" ? "text" : "checkbox"} className="size-3.5" />
                  </span>
                  {FIELD_LABELS[kind]}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 px-1 text-[12px] leading-snug text-muted-foreground">
            {armed ? "Cliquez sur la page pour poser le champ." : "Glissez un champ sur la page, ou choisissez-le puis cliquez où le poser."}
          </p>
        </section>
      </aside>

      <PdfViewer
        ref={viewer}
        src={src}
        name={name}
        workerSrc={workerSrc}
        viewportClassName={cn(armed && "[&_[data-page-layer]]:cursor-crosshair", viewportClassName)}
        onLoad={(p) => {
          pages.current = p;
        }}
        onPageChange={(i) => {
          currentPage.current = i;
        }}
        onScaleChange={setScale}
        toolbar={
          <span className="ml-2 hidden font-mono text-[11px] text-muted-foreground tabular-nums sm:inline" data-testid="field-count">
            {fields.length} champ{fields.length > 1 ? "s" : ""}
          </span>
        }
        renderOverlay={({ page, width, height }) => {
          return (
            <div
              data-page-layer={page.index}
              className="absolute inset-0"
              onPointerDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (armed) {
                  const r = e.currentTarget.getBoundingClientRect();
                  add(armed, page.index, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
                  setArmed(null);
                } else setSelected(null);
              }}
            >
              {fields
                .filter((f) => f.page === page.index)
                .map((f) => (
                  <FieldBox
                    key={f.id}
                    field={f}
                    page={page}
                    width={width}
                    height={height}
                    tone={toneOf(f.recipientId)}
                    recipientName={nameOf(f.recipientId)}
                    recipients={people}
                    toneOf={toneOf}
                    selected={selected === f.id}
                    onSelect={() => setSelected(f.id)}
                    onChange={(patch) => update(f.id, patch)}
                    onRemove={() => remove(f.id)}
                    onDuplicate={() => duplicate(f.id)}
                    onDeselect={() => setSelected(null)}
                  />
                ))}
            </div>
          );
        }}
      />

      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>

      {drag && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 grid place-items-center rounded-[4px] bg-(--field-fill) ring-1 ring-(--field-edge) transition-opacity"
          style={{
            ...fieldColors(activeTone),
            left: drag.x,
            top: drag.y,
            width: FIELD_SIZES[drag.kind].width * scale,
            height: FIELD_SIZES[drag.kind].height * scale,
            transform: "translate(-50%, -50%)",
            opacity: drag.over ? 0.95 : 0.7,
          }}
        >
          <FieldFace kind={drag.kind} compact={drag.kind === "checkbox"} />
        </div>
      )}
    </div>
  );
}

type FieldBoxProps = {
  field: SignField;
  page: PdfPage;
  width: number;
  height: number;
  tone: string;
  recipientName: string;
  recipients: Recipient[];
  toneOf: (id: string) => string;
  selected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<SignField>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onDeselect: () => void;
};

function FieldBox({ field, page, width, height, tone, recipientName, recipients, toneOf, selected, onSelect, onChange, onRemove, onDuplicate, onDeselect }: FieldBoxProps) {
  const min = minFieldRect({ width: page.width, height: page.height });
  const gesture = React.useRef<{ handle: Handle | "move"; x: number; y: number; rect: Rect } | null>(null);
  const [active, setActive] = React.useState(false);
  const r = field.rect;
  const px = { left: r.x * width, top: r.y * height, width: r.width * width, height: r.height * height };

  const begin = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const handle = (e.currentTarget.dataset.handle ?? "move") as Handle | "move";
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    gesture.current = { handle, x: e.clientX, y: e.clientY, rect: field.rect };
    setActive(true);
    onSelect();
  };
  const move = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const dx = (e.clientX - g.x) / width;
    const dy = (e.clientY - g.y) / height;
    let { x, y, width: w, height: h } = g.rect;
    if (g.handle === "move") {
      x += dx;
      y += dy;
    } else {
      if (g.handle.includes("e")) w += dx;
      if (g.handle.includes("s")) h += dy;
      if (g.handle.includes("w")) {
        x += Math.min(dx, w - min.width);
        w -= Math.min(dx, w - min.width);
      }
      if (g.handle.includes("n")) {
        y += Math.min(dy, h - min.height);
        h -= Math.min(dy, h - min.height);
      }
      // Never past the page edge while resizing.
      if (x < 0) [w, x] = [w + x, 0];
      if (y < 0) [h, y] = [h + y, 0];
      w = Math.min(w, 1 - x);
      h = Math.min(h, 1 - y);
    }
    onChange({ rect: clampRect({ x, y, width: w, height: h }, min) });
  };
  const end = () => {
    gesture.current = null;
    setActive(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.025 : 0.005;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[e.key]) {
      e.preventDefault();
      const [ax, ay] = arrows[e.key];
      if (e.altKey) onChange({ rect: clampRect({ ...r, width: r.width + ax * step, height: r.height + ay * step }, min) });
      else onChange({ rect: clampRect({ ...r, x: r.x + ax * step, y: r.y + ay * step }, min) });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove();
    } else if (e.key === "Escape") {
      onDeselect();
      (e.currentTarget as HTMLElement).blur();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
      e.preventDefault();
      onDuplicate();
    }
  };

  const compact = px.width < 70 || field.kind === "checkbox";
  const below = r.y < 0.08;

  return (
    <div
      className="absolute"
      style={{ ...fieldColors(tone), left: px.left, top: px.top, width: px.width, height: px.height, zIndex: selected ? 3 : 1 }}
      data-field-kind={field.kind}
    >
      <div
        role="button"
        tabIndex={0}
        data-field-id={field.id}
        data-testid="field-box"
        aria-pressed={selected}
        aria-label={`${FIELD_LABELS[field.kind]} de ${recipientName}, page ${page.index + 1}${isRequired(field) ? ", obligatoire" : ""}. Flèches pour déplacer, Alt et flèches pour redimensionner, Suppr pour retirer.`}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onFocus={onSelect}
        onKeyDown={onKeyDown}
        className={cn(
          "grid size-full cursor-move touch-none place-items-center rounded-[4px] bg-(--field-fill) ring-1 ring-(--field-edge) outline-none select-none",
          "transition-[box-shadow,background-color] duration-150 hover:bg-(--field-fill-strong) motion-reduce:transition-none",
          selected && "bg-(--field-fill-strong) ring-2 ring-(--field-tone)",
          active && "cursor-grabbing",
        )}
      >
        <FieldFace kind={field.kind} label={field.label} compact={compact} />
        {!isRequired(field) && !compact && <span className="absolute top-0.5 right-1 text-[9px] font-medium text-(--field-ink) opacity-70">facultatif</span>}
      </div>
      {selected &&
        HANDLES.map((h) => (
          <span
            key={h}
            aria-hidden="true"
            data-handle={h}
            onPointerDown={begin}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            className={cn(
              "absolute size-2.5 touch-none rounded-full bg-white ring-2 ring-(--field-tone) after:absolute after:-inset-2.5",
              h === "nw" && "-top-1.5 -left-1.5 cursor-nwse-resize",
              h === "ne" && "-top-1.5 -right-1.5 cursor-nesw-resize",
              h === "sw" && "-bottom-1.5 -left-1.5 cursor-nesw-resize",
              h === "se" && "-right-1.5 -bottom-1.5 cursor-nwse-resize",
            )}
          />
        ))}
      {selected && !active && (
        <div
          role="toolbar"
          aria-label="Champ sélectionné"
          className={cn("absolute left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-lg bg-[#1b1d22] p-1 text-white", below ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]")}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div role="radiogroup" aria-label="Attribuer à" className="flex items-center gap-0.5 pr-1">
            {recipients.map((rc) => (
              <button
                key={rc.id}
                type="button"
                role="radio"
                aria-checked={rc.id === field.recipientId}
                aria-label={`Attribuer à ${rc.name}`}
                title={rc.name}
                onClick={() => onChange({ recipientId: rc.id })}
                className="grid size-7 place-items-center rounded-md outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span
                  className="grid size-5 place-items-center rounded-full text-[8.5px] font-semibold text-white ring-offset-1 ring-offset-[#1b1d22] [[aria-checked=true]>&]:ring-2 [[aria-checked=true]>&]:ring-white"
                  style={{ background: toneOf(rc.id), ...inkOn(toneOf(rc.id)) }}
                >
                  {initialsOf(rc.name)}
                </span>
              </button>
            ))}
          </div>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-white/15" />
          {field.kind !== "signature" && (
            <button
              type="button"
              aria-pressed={isRequired(field)}
              onClick={() => onChange({ required: !isRequired(field) })}
              className="h-7 rounded-md px-2 text-[12px] text-white/65 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 aria-pressed:text-white"
              title="Obligatoire"
            >
              {isRequired(field) ? "Obligatoire" : "Facultatif"}
            </button>
          )}
          <ToolbarButton label="Dupliquer" onClick={onDuplicate}>
            <SignIcon name="copy" />
          </ToolbarButton>
          <ToolbarButton label="Retirer" onClick={onRemove}>
            <SignIcon name="trash" />
          </ToolbarButton>
        </div>
      )}
    </div>
  );
}

function ToolbarButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-7 place-items-center rounded-md text-white/65 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70"
    >
      {children}
    </button>
  );
}

