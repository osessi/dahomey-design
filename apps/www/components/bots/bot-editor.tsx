"use client";

import { useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { BOT_LIGHTS, BOT_TONES, TONE_VAR, type BotDesign, type BotTone } from "@/lib/bots/curated";
import { PNG_SIZES, colorProps, fileName, installCommand, save, usageSnippet } from "@/lib/bots/export";
import { ACCESSORY_LABELS, EYES_LABELS, KIND_LABELS, STATE_LABELS, STATE_SPOKEN, TONE_LABELS } from "@/lib/bots/labels";
import { cn } from "@/lib/utils";
import { Bot3D, cssColor, renderBotPng } from "@/registry/dahomey/ui/bot-3d/bot-3d";
import { BOT3D_ACCESSORIES_FOR, BOT3D_EYES_FOR, BOT3D_KINDS, BOT3D_STATES, fitLook, type Bot3DKind, type Bot3DState } from "@/registry/dahomey/ui/bot-3d/motion";
import { Button } from "@/registry/dahomey/ui/button";

export type Draft = {
  seed: string;
  design: BotDesign;
  state: Bot3DState;
  /** Custom colours, replacing the theme tokens; `null` keeps the token. */
  color: string | null;
  accent: string | null;
};

const STATE_OPTIONS = BOT3D_STATES.map((value) => ({ value, label: STATE_LABELS[value] }));
/** Small sizes of the preview row: they render lighter (no shadows, fewer pixels and frames). */
const ROW_SIZES = [48, 72, 112] as const;

const chip =
  "inline-flex h-7 cursor-pointer items-center rounded-md bg-surface-2 px-2.5 text-xs text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none";

/** The editor: a live 3D preview, body, eyes, accessory, variation, colours and state, and the exports. */
export function BotEditor({ draft, onChange, onGenerate }: { draft: Draft; onChange: (draft: Draft) => void; onGenerate: () => void }) {
  const { seed, design, state } = draft;
  const setDesign = (patch: Partial<BotDesign>) => onChange({ ...draft, design: { ...design, ...patch } });
  // Another body keeps the eyes and accessory when it offers them, else takes its own defaults.
  const setKind = (kind: Bot3DKind) => {
    const { eyes, accessory } = fitLook({ ...design, kind });
    setDesign({ kind, eyes, accessory });
  };
  const { color, accent } = colorProps(design, draft);
  const [status, setStatus] = useState("");
  const announce = (text: string) => {
    setStatus("");
    window.setTimeout(() => setStatus(text), 50);
  };
  const install = installCommand();
  const installByUrl = installCommand("pnpm", { url: true });
  const usage = usageSnippet(seed, design, draft);
  const name = seed || "Bot";
  const spoken = STATE_SPOKEN[state];

  const png = async (size: number) => {
    const el = document.documentElement;
    const blob = await renderBotPng(
      {
        look: { kind: design.kind, eyes: design.eyes, accessory: design.accessory, variant: design.variant },
        state,
        colors: () => ({ primary: cssColor(color, el), second: cssColor(accent, el), third: cssColor("var(--brand-3)", el) }),
      },
      size,
    ).catch(() => null);
    if (!blob) return announce("Échec du PNG : WebGL n'est pas disponible");
    save(blob, `${fileName(seed)}-${size}.png`);
    announce(`PNG ${size} px téléchargé`);
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-xl bg-surface-1 p-4 lg:sticky lg:top-20 lg:self-start">
        <div className="grid place-items-center rounded-lg bg-surface-2 py-4">
          <Bot3D
            kind={design.kind}
            eyes={design.eyes}
            accessory={design.accessory}
            variant={design.variant}
            color={color}
            accent={accent}
            state={state}
            size={260}
            label={spoken ? `${name}, ${spoken}` : name}
            data-testid="bot-preview"
            fallbackSrc={`/bots3d/${design.kind}.png`}
            className="max-w-full"
            style={{ width: "min(260px, 70vw)", height: "min(260px, 70vw)" }}
          />
        </div>
        <Segmented label="État" options={STATE_OPTIONS} value={state} onChange={(s) => onChange({ ...draft, state: s })} className="w-full" />
        <div className="flex items-end justify-center gap-3 rounded-lg bg-surface-2 p-3" role="group" aria-label="Tailles">
          {ROW_SIZES.map((size) => (
            <Bot3D
              key={size}
              kind={design.kind}
              eyes={design.eyes}
              accessory={design.accessory}
              variant={design.variant}
              color={color}
              accent={accent}
              state={state}
              size={size}
            />
          ))}
        </div>
        <div className="grid gap-1.5">
          <p className="text-xs font-medium text-muted-foreground">Télécharger en PNG, rendu depuis la scène 3D</p>
          <div className="grid grid-cols-3 gap-1.5">
            {PNG_SIZES.map((size) => (
              <Button key={size} variant="soft" size="sm" className="text-xs" onClick={() => png(size)} data-testid={`bot-png-${size}`}>
                {size} px
              </Button>
            ))}
          </div>
        </div>
        <CopyAction label="Copier le code React" text={usage} onFail={() => announce("Copie impossible : le presse-papiers est refusé")} />
        <p className="sr-only" aria-live="polite">
          {status}
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 rounded-xl bg-surface-1 p-4">
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid min-w-0 flex-1 gap-1 text-xs text-muted-foreground">
            Nom ou graine
            <input
              value={seed}
              onChange={(e) => onChange({ ...draft, seed: e.target.value })}
              data-testid="bot-seed"
              spellCheck={false}
              className="h-9 min-w-0 rounded-md bg-surface-2 px-3 font-mono text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <Button onClick={onGenerate} data-testid="bot-generate">
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" />
            </svg>
            Générer
          </Button>
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">« Générer » tire un nouveau bot ; la même graine donne toujours le même.</p>

        <div className="grid gap-1.5">
          <BodyPicker value={design.kind} onPick={setKind} />
        </div>
        <Chips
          title="Yeux"
          testId="bot-eyes"
          options={BOT3D_EYES_FOR[design.kind].map((v) => ({ value: v, label: EYES_LABELS[v] }))}
          value={design.eyes}
          onPick={(eyes) => setDesign({ eyes })}
        />
        <Chips
          title="Accessoire"
          testId="bot-accessory"
          options={BOT3D_ACCESSORIES_FOR[design.kind].map((v) => ({ value: v, label: ACCESSORY_LABELS[v] }))}
          value={design.accessory}
          onPick={(accessory) => setDesign({ accessory })}
        />
        <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
          <span className="flex justify-between">
            Variation des proportions <span className="font-mono font-normal text-(--faint)">{design.variant.toFixed(1)}</span>
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.1}
            value={design.variant}
            onChange={(e) => setDesign({ variant: Number(e.target.value) })}
            className="accent-(--primary)"
            data-testid="bot-variant"
          />
        </label>
        <ColourPicker
          title="Couleur du corps"
          options={BOT_TONES.map((t) => ({ value: t, label: TONE_LABELS[t] }))}
          value={draft.color === null ? design.tone : null}
          custom={draft.color}
          onPick={(tone) => onChange({ ...draft, design: { ...design, tone }, color: null })}
          onCustom={(c) => onChange({ ...draft, color: c })}
          customLabel="Couleur du corps personnalisée"
        />
        <ColourPicker
          title="Couleur de lumière"
          options={BOT_LIGHTS.map((t) => ({ value: t, label: TONE_LABELS[t] }))}
          value={draft.accent === null ? design.light : null}
          custom={draft.accent}
          onPick={(light) => onChange({ ...draft, design: { ...design, light }, accent: null })}
          onCustom={(c) => onChange({ ...draft, accent: c })}
          customLabel="Couleur de lumière personnalisée"
        />

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 pt-1">
          <p className="text-xs font-medium text-muted-foreground">Installer le composant 3D (three.js)</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="bot-install">
              {install}
            </code>
            <CopyButton text={install} label="Copier la commande" />
          </div>
          <p className="text-xs text-muted-foreground">Sans déclarer le registre, par l&apos;adresse de l&apos;élément :</p>
          <div className="flex items-center gap-2 rounded-md bg-surface-2 py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-xs" data-testid="bot-install-url">
              {installByUrl}
            </code>
            <CopyButton text={installByUrl} label="Copier la commande par URL" />
          </div>
          <pre
            tabIndex={0}
            aria-label="Code React du bot"
            className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="bot-usage"
          >
            {usage}
          </pre>
        </div>
      </div>
    </div>
  );
}

const SWATCH: Record<BotTone, string> = TONE_VAR;

/** The bodies as small live bots with their names; one is pressed. */
function BodyPicker({ value, onPick }: { value: Bot3DKind; onPick: (kind: Bot3DKind) => void }) {
  return (
    <div role="group" aria-label="Corps" className="grid grid-cols-4 gap-1.5" data-testid="bot-kinds">
      {BOT3D_KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          aria-pressed={kind === value}
          onClick={() => onPick(kind)}
          className="grid cursor-pointer justify-items-center gap-0.5 rounded-md bg-surface-2 px-1 pt-1.5 pb-2 text-[11px] leading-tight text-muted-foreground outline-none transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-surface-3 aria-pressed:font-medium aria-pressed:text-foreground motion-reduce:transition-none"
        >
          <Bot3D kind={kind} size={44} followPointer={false} fallbackSrc={`/bots3d/${kind}.png`} />
          {KIND_LABELS[kind]}
        </button>
      ))}
    </div>
  );
}

function Chips<T extends string>({
  title,
  testId,
  options,
  value,
  onPick,
}: {
  title: string;
  testId: string;
  options: { value: T; label: string }[];
  value: T;
  onPick: (value: T) => void;
}) {
  const id = `${testId}-title`;
  return (
    <div className="grid gap-1.5">
      <p className="text-xs font-medium text-muted-foreground" id={id}>
        {title}
      </p>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1" data-testid={testId}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onPick(o.value)} className={chip}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ColourPicker<T extends BotTone>({
  title,
  options,
  value,
  custom,
  onPick,
  onCustom,
  customLabel,
}: {
  title: string;
  options: { value: T; label: string }[];
  value: T | null;
  custom: string | null;
  onPick: (value: T) => void;
  onCustom: (color: string) => void;
  customLabel: string;
}) {
  const id = `bot-colour-${title.replace(/\W+/g, "-")}`;
  return (
    <div className="grid gap-1.5">
      <p className="text-xs font-medium text-muted-foreground" id={id}>
        {title}
      </p>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onPick(o.value)} className={cn(chip, "gap-1.5")}>
            <span aria-hidden className="size-3 rounded-full" style={{ background: SWATCH[o.value] }} />
            {o.label}
          </button>
        ))}
        <label className={cn(chip, "relative gap-1.5 focus-within:ring-2 focus-within:ring-ring", custom !== null && "bg-surface-3 font-medium text-foreground")}>
          <span aria-hidden className={cn("size-3 rounded-full", custom === null && "ring-[1.5px] ring-current ring-inset")} style={custom ? { background: custom } : undefined} />
          Personnalisée
          <input
            type="color"
            value={custom ?? "#c4521a"}
            onChange={(e) => onCustom(e.target.value)}
            aria-label={customLabel}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

/** A copy button whose label says what it copies, and « Copié » for a moment after. */
function CopyAction({ label, text, onFail }: { label: string; text: string; onFail: () => void }) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="soft"
      size="sm"
      className="text-xs"
      data-testid="bot-copy-react"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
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
