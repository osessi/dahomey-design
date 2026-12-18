"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { cn } from "@/lib/utils";
import { downloadPng, downloadSvg, resolvePaint, shapeInstall } from "@/lib/tools/shape-export";
import { Button } from "@/registry/dahomey/ui/button";
import { Switch } from "@/registry/dahomey/ui/switch";
import { ShapeArt, shapeArtCode, shapeArtSvg, type ShapeArtOptions, type ShapeToken } from "@/registry/dahomey/ui/shape-art/shape-art";
import { SHAPES, SHAPE_FAMILY_LABELS, SHAPE_NAMES, type ShapeFamily, type ShapeName } from "@/registry/dahomey/ui/shape-art/shapes";

type Family = ShapeFamily | "all";
type Breath = ShapeName | "self";

const FAMILY_OPTIONS = [
  { value: "all", label: "Toutes" },
  ...(Object.keys(SHAPE_FAMILY_LABELS) as ShapeFamily[]).map((value) => ({ value, label: SHAPE_FAMILY_LABELS[value] })),
] as const satisfies readonly { value: Family; label: string }[];

const TONES: { value: ShapeToken; label: string }[] = [
  { value: "primary", label: "Primaire" },
  { value: "brand-2", label: "Marque 2" },
  { value: "brand-3", label: "Marque 3" },
  { value: "foreground", label: "Encre" },
];

const MOTION_OPTIONS = [
  { value: "still", label: "Immobile" },
  { value: "breathe", label: "Respire" },
] as const;

const DEFAULTS = {
  shape: "rosette" as ShapeName,
  tone: "primary" as ShapeToken | "custom",
  custom: "#c4521a",
  rotation: 0,
  filled: true,
  shadow: true,
  shadowAngle: 45,
  echo: true,
  echoAngle: -18,
  motion: "still" as "still" | "breathe",
  breatheTo: "self" as Breath,
  duration: 8,
};

/** The « Studio de formes »: pick a silhouette, colour and layers, make it breathe, export or install it. */
export function ShapeStudio() {
  const [s, setS] = useState(DEFAULTS);
  const [family, setFamily] = useState<Family>("all");
  const [status, setStatus] = useState("");
  const set = (patch: Partial<typeof DEFAULTS>) => setS((prev) => ({ ...prev, ...patch }));
  const info = SHAPES[s.shape];
  const shown = SHAPE_NAMES.filter((n) => family === "all" || SHAPES[n].family === family);
  const changed = JSON.stringify(s) !== JSON.stringify(DEFAULTS);

  const options: ShapeArtOptions = {
    shape: s.shape,
    color: s.tone === "custom" ? s.custom : s.tone,
    rotation: s.rotation,
    filled: s.filled,
    shadow: s.shadow,
    shadowAngle: s.shadowAngle,
    echo: s.echo,
    echoAngle: s.echoAngle,
    motion: s.motion,
    breatheTo: s.breatheTo === "self" ? undefined : s.breatheTo,
    duration: s.duration,
    label: info.label,
  };
  const code = shapeArtCode(options);
  const svg = () => shapeArtSvg(options, resolvePaint(options.color));
  const install = shapeInstall();
  const installByUrl = shapeInstall("pnpm", { url: true });
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Cleared first, so the same message is announced again.
  const announce = (text: string) => {
    setStatus("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(text), 50);
  };

  return (
    <div className="px-1 pt-6 pb-16 sm:px-3.5 xl:px-0 xl:pt-7">
      <div className="mx-auto w-full max-w-[1280px]">
        <header className="mb-6 max-w-[680px]">
          <p className="text-xs font-medium tracking-[0.05em] text-(--faint) uppercase">Outils</p>
          <h1 className="mt-1 text-[32px] leading-tight font-semibold tracking-[-0.03em]">Studio de formes</h1>
          <p className="mt-1.5 text-muted-foreground">
            {SHAPE_NAMES.length} silhouettes, dont {SHAPE_NAMES.filter((n) => SHAPES[n].family === "dahomey").length} tirées du Dahomey et du Fa. Choisis une forme, ses couleurs et ses calques, fais-la respirer, puis
            exporte-la en SVG, PNG ou React, ou installe le composant.
          </p>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)]">
          {/* Stage and exports */}
          <section aria-label="Aperçu et export" className="grid min-w-0 gap-3 lg:sticky lg:top-4">
            <div className="relative overflow-hidden rounded-xl bg-surface-1" data-testid="shape-stage">
              <div className="relative z-0 mx-auto aspect-square w-full max-w-[560px] p-[12%]">
                <ShapeArt {...options} className="size-full" />
              </div>
              {/* Text sits above the drawing, on the same inset as the corner below. */}
              <div className="pointer-events-none absolute top-4 left-4 z-10 grid gap-0.5">
                <p className="text-sm font-semibold">{info.label}</p>
                <p className="text-xs text-muted-foreground">{SHAPE_FAMILY_LABELS[info.family]}</p>
              </div>
              <p className="pointer-events-none absolute right-4 bottom-4 z-10 rounded-md bg-surface-2 px-2 py-1 font-mono text-[11px] text-muted-foreground">
                {s.motion === "breathe" ? `respire · ${s.duration} s` : "immobile"}
              </p>
            </div>
            {info.note && <p className="text-sm text-muted-foreground">{info.note}</p>}

            <div className="grid grid-cols-2 gap-1.5 xl:grid-cols-4">
              <CopyAction label="Copier le SVG" text={svg} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
              <CopyAction label="Copier React" text={() => code} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
              <Button variant="soft" size="sm" className="justify-start text-xs" onClick={() => (downloadSvg(svg(), `forme-${s.shape}`), announce("SVG téléchargé"))}>
                Télécharger SVG
              </Button>
              <Button
                variant="soft"
                size="sm"
                className="justify-start text-xs"
                onClick={() =>
                  downloadPng(svg(), `forme-${s.shape}`).then(
                    (ok) => announce(ok ? "PNG téléchargé" : "Échec du PNG"),
                    () => announce("Échec du PNG"),
                  )
                }
              >
                Télécharger PNG
              </Button>
            </div>
            <p className="sr-only" aria-live="polite">
              {status}
            </p>

            <div className="grid gap-1.5 rounded-xl bg-surface-1 p-3">
              <p className="text-xs font-medium text-muted-foreground">Installer le composant</p>
              <CommandRow command={install} label="Copier la commande" testId="shape-install" />
              <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
              <CommandRow command={installByUrl} label="Copier la commande par URL" />
              <pre className="mt-1 overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground" data-testid="shape-code">
                {code}
              </pre>
            </div>
          </section>

          {/* Controls */}
          <div className="grid min-w-0 gap-3">
            <Panel title="Silhouette" aside={`${shown.length}`}>
              <Segmented label="Famille de formes" options={FAMILY_OPTIONS} value={family} onChange={setFamily} className="w-full overflow-x-auto whitespace-nowrap" />
              <ul className="grid grid-cols-5 gap-1 sm:grid-cols-7 lg:grid-cols-5" aria-label="Silhouettes">
                {shown.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={s.shape === name}
                      aria-label={SHAPES[name].label}
                      title={SHAPES[name].label}
                      onClick={() => set({ shape: name, breatheTo: s.breatheTo === name ? "self" : s.breatheTo })}
                      className="grid aspect-square w-full place-items-center rounded-lg bg-surface-2 p-2 text-muted-foreground outline-none transition-colors duration-200 hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:text-primary motion-reduce:transition-none"
                    >
                      <svg viewBox="0 0 100 100" aria-hidden className="size-full">
                        <path d={SHAPES[name].path} fill="currentColor" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Couleur">
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Couleur de la forme">
                {TONES.map((t) => (
                  <ToneChip key={t.value} checked={s.tone === t.value} onClick={() => set({ tone: t.value })} swatch={`var(--${t.value})`}>
                    {t.label}
                  </ToneChip>
                ))}
                <label
                  className={cn(
                    "relative inline-flex h-8 cursor-pointer items-center gap-2 rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground focus-within:ring-2 focus-within:ring-ring",
                    s.tone === "custom" && "bg-surface-3 text-foreground",
                  )}
                >
                  <span className="size-3.5 rounded-full" style={{ background: s.custom }} />
                  Personnalisée
                  <input
                    type="color"
                    value={s.custom}
                    onChange={(e) => set({ tone: "custom", custom: e.target.value })}
                    onClick={() => set({ tone: "custom" })}
                    aria-label="Couleur personnalisée"
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>
            </Panel>

            <Panel title="Calques">
              <Toggle label="Aplat" hint={s.filled ? "Forme pleine" : "Contour seul"} checked={s.filled} onChange={(filled) => set({ filled })} />
              <Toggle label="Ombre portée" checked={s.shadow} onChange={(shadow) => set({ shadow })}>
                <Range label="Direction de l'ombre" value={s.shadowAngle} min={-180} max={180} unit="°" disabled={!s.shadow} onChange={(shadowAngle) => set({ shadowAngle })} />
              </Toggle>
              <Toggle label="Contour arrière" checked={s.echo} onChange={(echo) => set({ echo })}>
                <Range label="Décalage du contour" value={s.echoAngle} min={-180} max={180} unit="°" disabled={!s.echo} onChange={(echoAngle) => set({ echoAngle })} />
              </Toggle>
              <Range label="Rotation" value={s.rotation} min={-180} max={180} unit="°" onChange={(rotation) => set({ rotation })} />
            </Panel>

            <Panel title="Mouvement">
              <Segmented label="Mouvement" options={MOTION_OPTIONS} value={s.motion} onChange={(motion) => set({ motion })} radio className="w-full" />
              {s.motion === "breathe" && (
                <>
                  <BreathSelect value={s.breatheTo} current={s.shape} onChange={(breatheTo) => set({ breatheTo })} />
                  <Range label="Durée d'une respiration" value={s.duration} min={4} max={20} unit=" s" onChange={(duration) => set({ duration })} />
                  <p className="text-xs text-muted-foreground">Le mouvement s&apos;arrête hors de l&apos;écran et quand le système demande moins d&apos;animations.</p>
                </>
              )}
            </Panel>

            <Button variant="soft" size="sm" onClick={() => setS(DEFAULTS)} disabled={!changed} className="w-fit">
              Réinitialiser
            </Button>
            <p className="text-xs text-muted-foreground">
              Silhouettes organiques et modèle de calques d&apos;après le studio de formes de{" "}
              <a href="https://cojeev.com/ui/docs/shape" className="underline underline-offset-2 hover:text-foreground" target="_blank" rel="noreferrer">
                Cojeev
              </a>{" "}
              (MIT, Sanjay Kumar).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 rounded-xl bg-surface-1 p-3.5" aria-label={title}>
      <h2 className="flex items-center justify-between text-[13px] font-semibold">
        {title}
        {aside && <span className="font-mono text-[11px] font-normal text-muted-foreground">{aside}</span>}
      </h2>
      {children}
    </section>
  );
}

function ToneChip({ checked, onClick, swatch, children }: { checked: boolean; onClick: () => void; swatch: string; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className="inline-flex h-8 items-center gap-2 rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-surface-3 aria-checked:text-foreground motion-reduce:transition-none"
    >
      <span className="size-3.5 rounded-full" style={{ background: swatch }} />
      {children}
    </button>
  );
}

function Toggle({ label, hint, checked, onChange, children }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm">
          {label}
          {hint && <span className="ml-2 text-xs text-muted-foreground">{hint}</span>}
        </label>
        <Switch id={id} checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} />
      </div>
      {children}
    </div>
  );
}

function Range({ label, value, min, max, unit, disabled, onChange }: { label: string; value: number; min: number; max: number; unit: string; disabled?: boolean; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className={cn("grid gap-1", disabled && "opacity-50")}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-mono text-[11px] text-foreground">
          {value}
          {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
    </div>
  );
}

function BreathSelect({ value, current, onChange }: { value: Breath; current: ShapeName; onChange: (v: Breath) => void }) {
  const id = useId();
  const choices = useMemo(() => SHAPE_NAMES.filter((n) => n !== current), [current]);
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        Respire vers
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as Breath)}
        className="h-9 rounded-md bg-surface-2 px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="self">La même forme, qui se gonfle</option>
        {(Object.keys(SHAPE_FAMILY_LABELS) as ShapeFamily[]).map((f) => (
          <optgroup key={f} label={SHAPE_FAMILY_LABELS[f]}>
            {choices
              .filter((n) => SHAPES[n].family === f)
              .map((n) => (
                <option key={n} value={n}>
                  {SHAPES[n].label}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

function CommandRow({ command, label, testId }: { command: string; label: string; testId?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
      <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid={testId}>
        {command}
      </code>
      <CopyButton text={command} label={label} />
    </div>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: () => string; onFail: () => void }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="soft"
      size="sm"
      className="justify-start text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setDone(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 1600);
        } catch {
          onFail();
        }
      }}
    >
      <span aria-live="polite">{done ? "Copié" : label}</span>
    </Button>
  );
}
