"use client";

/*
 * Signature pad: draw with a pressure-like pen, type the name in a handwriting
 * font, or import a picture. Undo, clear, two paper inks, export to PNG and SVG.
 * SignatureButton is the pill that grows into the pad's dialog and shrinks back
 * into itself, carrying the adopted signature.
 */

import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { Input } from "@/components/dahomey/input";
import { Switch } from "@/components/dahomey/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dahomey/tabs";
import { cn } from "@/lib/utils";
import { MorphDialog } from "./morph-dialog";
import { INKS, type InkName, type SignatureValue } from "./sign-core";
import { SignIcon } from "./sign-icons";
import { exportDrawn, exportImage, exportTyped, inkLength, outlineToPath, readFileAsDataUrl, strokeOutline, type InkPoint, type InkStroke } from "./signature-export";

export type SignatureMode = "draw" | "type" | "upload";

export type SignatureFont = { id: string; label: string; family: string };

/** Handwriting fonts for the Type tab. Load them in your app (next/font) and set these variables. */
export const SIGNATURE_FONTS: SignatureFont[] = [
  { id: "script", label: "Signature", family: "var(--font-sign-script, 'Mrs Saint Delafield', cursive)" },
  { id: "pen", label: "Plume", family: "var(--font-sign-pen, 'Allura', cursive)" },
  { id: "hand", label: "Manuscrite", family: "var(--font-sign-hand, 'Caveat', cursive)" },
];

/** The paper the pad and the fields are drawn on: the same in light and dark. */
export const PAPER = "#fbfaf6";

const PAD = { signature: { w: 600, h: 240 }, initials: { w: 360, h: 240 } } as const;
const MIN_INK = { signature: 90, initials: 40 } as const;
const MAX_UPLOAD = 5 * 1024 * 1024;

/** A CSS font-family (variables allowed) as the browser resolves it, for drawing on a canvas. */
export function resolveFont(family: string): string {
  if (typeof document === "undefined") return family;
  const span = document.createElement("span");
  span.style.fontFamily = family;
  span.style.position = "absolute";
  span.style.visibility = "hidden";
  document.body.append(span);
  const resolved = getComputedStyle(span).fontFamily;
  span.remove();
  return resolved || family;
}

export type SignaturePadProps = {
  /** Signature or initials: initials get a squarer pad and two letters typed by default. */
  kind?: "signature" | "initials";
  /** Tabs offered, in this order. */
  modes?: SignatureMode[];
  /** Pre-fills the Type tab. */
  defaultName?: string;
  fonts?: SignatureFont[];
  defaultInk?: InkName;
  /** Called with the current signature (or null when empty) after each change. */
  onChange?: (value: SignatureValue | null) => void;
  /** Shows the adopt button; called with the signature when pressed. */
  onAdopt?: (value: SignatureValue) => void;
  adoptLabel?: string;
  /** Show the consent line above the adopt button. */
  consent?: boolean;
  className?: string;
};

export function SignaturePad({
  kind = "signature",
  modes = ["draw", "type", "upload"],
  defaultName = "",
  fonts = SIGNATURE_FONTS,
  defaultInk = "black",
  onChange,
  onAdopt,
  adoptLabel = kind === "initials" ? "Adopter ces initiales" : "Adopter la signature",
  consent = true,
  className,
}: SignaturePadProps) {
  const [mode, setMode] = React.useState<SignatureMode>(modes[0] ?? "draw");
  const [ink, setInk] = React.useState<InkName>(defaultInk);
  const [value, setValue] = React.useState<SignatureValue | null>(null);
  const [busy, setBusy] = React.useState(false);
  const color = INKS[ink].color;

  const emit = React.useCallback(
    (next: SignatureValue | null) => {
      setValue(next);
      onChange?.(next);
    },
    [onChange],
  );

  const adopt = async () => {
    if (!value || !onAdopt) return;
    setBusy(true);
    try {
      onAdopt(value);
    } finally {
      setBusy(false);
    }
  };

  const labels: Record<SignatureMode, string> = { draw: "Dessiner", type: "Taper", upload: "Importer" };
  const icons = { draw: "draw", type: "type", upload: "upload" } as const;

  return (
    <div data-slot="signature-pad" data-kind={kind} className={cn("grid gap-3", className)}>
      <Tabs
        value={mode}
        onValueChange={(v) => {
          setMode(v as SignatureMode);
          emit(null);
        }}
      >
        {modes.length > 1 && (
          <TabsList aria-label="Façon de signer" className="w-full">
            {modes.map((m) => (
              <TabsTrigger key={m} value={m} className="flex-1 gap-1.5">
                <SignIcon name={icons[m]} className="size-3.5" />
                {labels[m]}
              </TabsTrigger>
            ))}
          </TabsList>
        )}
        {modes.includes("draw") && (
          <TabsContent value="draw" className="mt-3">
            <DrawPane kind={kind} ink={color} onValue={emit} />
          </TabsContent>
        )}
        {modes.includes("type") && (
          <TabsContent value="type" className="mt-3">
            <TypePane kind={kind} ink={color} fonts={fonts} defaultName={defaultName} onValue={emit} />
          </TabsContent>
        )}
        {modes.includes("upload") && (
          <TabsContent value="upload" className="mt-3">
            <UploadPane kind={kind} onValue={emit} />
          </TabsContent>
        )}
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {mode !== "upload" ? (
          <div role="radiogroup" aria-label="Encre" className="flex items-center gap-1">
            {(Object.keys(INKS) as InkName[]).map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={ink === name}
                aria-label={INKS[name].label}
                title={INKS[name].label}
                onClick={() => setInk(name)}
                className="group/ink grid size-8 place-items-center rounded-md transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span
                  className="size-4 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_28%,transparent)] ring-offset-2 ring-offset-[var(--surface-1)] transition-shadow group-aria-checked/ink:ring-2 group-aria-checked/ink:ring-[color-mix(in_srgb,var(--foreground)_55%,transparent)]"
                  style={{ background: INKS[name].color }}
                />
              </button>
            ))}
            <span className="ml-1 text-xs text-muted-foreground">{INKS[ink].label}</span>
          </div>
        ) : (
          <span />
        )}
        {onAdopt && (
          <Button size="sm" disabled={!value} loading={busy} onClick={adopt} data-testid="signature-adopt">
            {adoptLabel}
          </Button>
        )}
      </div>
      {onAdopt && consent && (
        <p className="text-[12px] leading-snug text-muted-foreground">
          En adoptant {kind === "initials" ? "ces initiales" : "cette signature"}, vous acceptez qu&apos;elle ait la même valeur que votre signature manuscrite sur ce document.
        </p>
      )}
    </div>
  );
}

/* ── Draw ─────────────────────────────────────────────────────────── */

function DrawPane({ kind, ink, onValue }: { kind: "signature" | "initials"; ink: string; onValue: (v: SignatureValue | null) => void }) {
  const box = PAD[kind];
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const strokes = React.useRef<InkStroke[]>([]);
  const current = React.useRef<InkStroke | null>(null);
  const frame = React.useRef(0);
  const [count, setCount] = React.useState(0);
  const [drawing, setDrawing] = React.useState(false);
  const inkRef = React.useRef(ink);

  const paint = React.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ratio = canvas.width / box.w;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = inkRef.current;
    const all = current.current ? [...strokes.current, current.current] : strokes.current;
    for (const s of all) {
      const outline = strokeOutline(s);
      if (outline.length > 2) ctx.fill(new Path2D(outlineToPath(outline)));
    }
  }, [box.w]);

  const schedule = React.useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(paint);
  }, [paint]);

  // Keep the backing store sharp at any size and pixel density.
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(canvas.clientWidth * dpr);
      if (w > 0 && canvas.width !== w) {
        canvas.width = w;
        canvas.height = Math.round((w * box.h) / box.w);
        paint();
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [box.h, box.w, paint]);

  const publish = React.useCallback(() => {
    setCount(strokes.current.length);
    onValue(inkLength(strokes.current) >= MIN_INK[kind] ? exportDrawn(strokes.current, inkRef.current) : null);
  }, [kind, onValue]);

  React.useEffect(() => {
    inkRef.current = ink;
    paint();
    if (strokes.current.length) publish();
  }, [ink, paint, publish]);

  const toPad = (e: { clientX: number; clientY: number; pressure: number }, pen: boolean): InkPoint => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * box.w, ((e.clientY - r.top) / r.height) * box.h, pen ? e.pressure || 0.5 : 0.5];
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pen = e.pointerType === "pen";
    current.current = { pen, points: [toPad(e, pen)] };
    setDrawing(true);
    schedule();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = current.current;
    if (!s) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of events.length ? events : [e.nativeEvent]) s.points.push(toPad(ev, s.pen));
    schedule();
  };
  const end = () => {
    const s = current.current;
    if (!s) return;
    current.current = null;
    setDrawing(false);
    strokes.current = [...strokes.current, s];
    schedule();
    publish();
  };

  const undo = () => {
    strokes.current = strokes.current.slice(0, -1);
    paint();
    publish();
  };
  const clear = () => {
    strokes.current = [];
    paint();
    publish();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && strokes.current.length) {
      e.preventDefault();
      undo();
    }
  };

  const empty = count === 0 && !drawing;
  return (
    <div className="grid gap-2" onKeyDown={onKeyDown}>
      <div className="relative overflow-hidden rounded-xl" style={{ background: PAPER, aspectRatio: `${box.w} / ${box.h}` }}>
        <Baseline kind={kind} empty={empty} />
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label={`Zone de ${kind === "initials" ? "paraphe" : "signature"} : dessinez au doigt, au stylet ou à la souris. Au clavier, utilisez l'onglet Taper. Ctrl+Z annule le dernier trait.`}
          data-testid="signature-canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          className="absolute inset-0 size-full cursor-crosshair touch-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        />
      </div>
      <div className="flex items-center justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={undo} disabled={count === 0} className="text-muted-foreground">
          <SignIcon name="undo" />
          Annuler
        </Button>
        <Button variant="ghost" size="xs" onClick={clear} disabled={count === 0} className="text-muted-foreground">
          <SignIcon name="clear" />
          Effacer
        </Button>
      </div>
    </div>
  );
}

/** The signing line on the paper, with its cross and a hint that fades once there is ink. */
function Baseline({ kind, empty }: { kind: "signature" | "initials"; empty: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-[7%] bottom-[24%]">
      <div className="flex items-end gap-2">
        <svg viewBox="0 0 12 12" className="mb-1.5 size-2.5 shrink-0" stroke="rgb(22 24 29 / 0.38)" strokeWidth="1.4" strokeLinecap="round">
          <path d="M2 2l8 8M10 2 2 10" />
        </svg>
        <div className="h-px flex-1" style={{ background: "rgb(22 24 29 / 0.16)" }} />
      </div>
      <p
        className="mt-2 text-center text-[12px] transition-opacity duration-300 motion-reduce:transition-none"
        style={{ color: "rgb(22 24 29 / 0.42)", opacity: empty ? 1 : 0 }}
      >
        {kind === "initials" ? "Paraphez au-dessus de la ligne" : "Signez au-dessus de la ligne"}
      </p>
    </div>
  );
}

/* ── Type ─────────────────────────────────────────────────────────── */

function defaultInitials(name: string) {
  return name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 3);
}

function TypePane({ kind, ink, fonts, defaultName, onValue }: { kind: "signature" | "initials"; ink: string; fonts: SignatureFont[]; defaultName: string; onValue: (v: SignatureValue | null) => void }) {
  const [text, setText] = React.useState(kind === "initials" ? defaultInitials(defaultName) : defaultName);
  const [font, setFont] = React.useState(fonts[0]?.id ?? "");
  const inputId = React.useId();
  const chosen = fonts.find((f) => f.id === font) ?? fonts[0];

  React.useEffect(() => {
    let alive = true;
    const name = text.trim();
    if (!name || !chosen) {
      onValue(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      const value = await exportTyped(name, resolveFont(chosen.family), ink);
      if (alive) onValue(value);
    }, 160);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [text, chosen, ink, onValue]);

  return (
    <div className="grid gap-3">
      <div className="grid gap-1.5">
        <label htmlFor={inputId} className="text-[13px] font-medium">
          {kind === "initials" ? "Vos initiales" : "Votre nom complet"}
        </label>
        <Input
          id={inputId}
          value={text}
          maxLength={kind === "initials" ? 4 : 60}
          autoComplete={kind === "initials" ? "off" : "name"}
          placeholder={kind === "initials" ? "AD" : "Awa Dossou"}
          onChange={(e) => setText(e.target.value)}
          data-testid="signature-type-input"
        />
      </div>
      <div role="radiogroup" aria-label="Style d'écriture" className={cn("grid gap-2", kind === "initials" ? "grid-cols-3" : "sm:grid-cols-3")}>
        {fonts.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={font === f.id}
            onClick={() => setFont(f.id)}
            className="group/font relative flex h-[76px] flex-col justify-between overflow-hidden rounded-lg p-2.5 text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring aria-checked:ring-2 aria-checked:ring-primary"
            style={{ background: PAPER }}
          >
            <span className="truncate text-[30px] leading-none" style={{ fontFamily: f.family, color: ink }}>
              {text.trim() || (kind === "initials" ? "AD" : "Awa Dossou")}
            </span>
            <span className="text-[11px] font-medium" style={{ color: "rgb(22 24 29 / 0.5)" }}>
              {f.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Upload ───────────────────────────────────────────────────────── */

function UploadPane({ kind, onValue }: { kind: "signature" | "initials"; onValue: (v: SignatureValue | null) => void }) {
  const [source, setSource] = React.useState<string | null>(null);
  const [removeWhite, setRemoveWhite] = React.useState(true);
  const [preview, setPreview] = React.useState<SignatureValue | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [over, setOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const switchId = React.useId();

  React.useEffect(() => {
    if (!source) return;
    let alive = true;
    exportImage(source, removeWhite)
      .then((v) => {
        if (!alive) return;
        setPreview(v);
        onValue(v);
        if (!v) setError("Aucune encre trouvée dans cette image.");
      })
      .catch(() => alive && setError("Cette image ne peut pas être lue."));
    return () => {
      alive = false;
    };
  }, [source, removeWhite, onValue]);

  const take = async (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) return setError("Choisissez une image PNG, JPG, WebP ou SVG.");
    if (file.size > MAX_UPLOAD) return setError("L'image dépasse 5 Mo.");
    setSource(await readFileAsDataUrl(file));
  };

  return (
    <div className="grid gap-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={cn("relative grid place-items-center overflow-hidden rounded-xl p-4 transition-shadow", over && "ring-2 ring-primary")}
        style={{ background: PAPER, aspectRatio: `${PAD[kind].w} / ${PAD[kind].h}` }}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview.png} alt="Signature importée" className="max-h-[78%] max-w-[86%] object-contain" />
        ) : (
          <div className="grid justify-items-center gap-1.5 text-center" style={{ color: "rgb(22 24 29 / 0.55)" }}>
            <SignIcon name="upload" className="size-5" />
            <p className="text-[13px] font-medium" style={{ color: "rgb(22 24 29 / 0.8)" }}>
              Glissez une image de votre {kind === "initials" ? "paraphe" : "signature"}
            </p>
            <p className="text-[12px]">PNG, JPG, WebP ou SVG, 5 Mo au plus</p>
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void take(e.target.files?.[0])} data-testid="signature-upload-input" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={switchId} className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Switch id={switchId} size="sm" checked={removeWhite} onCheckedChange={(v) => setRemoveWhite(Boolean(v))} />
          Retirer le fond blanc
        </label>
        <Button variant="soft" size="xs" onClick={() => inputRef.current?.click()}>
          <SignIcon name="upload" />
          {source ? "Remplacer" : "Choisir un fichier"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-[12px] text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ── Display and the morphing button ─────────────────────────────── */

/** A signature as it sits on paper. */
export function SignatureImage({ value, className, alt = "Signature" }: { value: SignatureValue; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={value.png} alt={alt} draggable={false} className={cn("block h-full w-full min-h-0 min-w-0 object-contain", className)} />;
}

export type SignatureDialogProps = Omit<SignaturePadProps, "onAdopt" | "onChange" | "className"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The element the dialog grows from. */
  originRef?: React.RefObject<HTMLElement | null>;
  onAdopt: (value: SignatureValue) => void;
  title?: string;
  description?: string;
};

/** The pad in a dialog that grows out of `originRef` (a field, a button, a table cell). */
export function SignatureDialog({ open, onOpenChange, originRef, onAdopt, title, description, kind = "signature", ...pad }: SignatureDialogProps) {
  return (
    <MorphDialog
      open={open}
      onOpenChange={onOpenChange}
      originRef={originRef}
      title={title ?? (kind === "initials" ? "Vos initiales" : "Votre signature")}
      description={description ?? (kind === "initials" ? "Dessinez, tapez ou importez vos initiales." : "Dessinez, tapez ou importez votre signature.")}
    >
      <SignaturePad
        {...pad}
        kind={kind}
        onAdopt={(v) => {
          onAdopt(v);
          onOpenChange(false);
        }}
      />
    </MorphDialog>
  );
}

export type SignatureButtonProps = Omit<SignaturePadProps, "onAdopt" | "onChange" | "className"> & {
  value?: SignatureValue | null;
  onChange?: (value: SignatureValue) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
};

/** A pill that morphs into the signature dialog, then shows the adopted signature. */
export function SignatureButton({ value, onChange, label, disabled, className, kind = "signature", ...pad }: SignatureButtonProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLButtonElement>(null);
  const [inner, setInner] = React.useState<SignatureValue | null>(null);
  const shown = value === undefined ? inner : value;
  const text = label ?? (shown ? (kind === "initials" ? "Modifier mes initiales" : "Modifier ma signature") : kind === "initials" ? "Ajouter mes initiales" : "Créer ma signature");

  return (
    <>
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        data-slot="signature-button"
        data-open={open || undefined}
        className={cn(
          "group/sig inline-flex h-12 items-center gap-3 rounded-full bg-surface-2 py-1.5 pr-5 pl-1.5 text-[14px] font-medium text-foreground outline-none",
          "transition-[background-color,opacity,scale] duration-200 hover:bg-surface-3 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          "data-[open]:opacity-0 motion-reduce:transition-none",
          className,
        )}
      >
        <span className="grid h-9 min-w-9 place-items-center overflow-hidden rounded-full px-0.5" style={shown ? { background: PAPER, width: 64 } : undefined}>
          {shown ? <SignatureImage value={shown} alt="" className="h-7 w-auto max-w-[9rem]" /> : <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><SignIcon name="signature" /></span>}
        </span>
        {text}
      </button>
      <SignatureDialog
        {...pad}
        kind={kind}
        open={open}
        onOpenChange={setOpen}
        originRef={ref}
        onAdopt={(v) => {
          setInner(v);
          onChange?.(v);
        }}
      />
    </>
  );
}
