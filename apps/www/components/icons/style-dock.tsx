"use client";

import { Slider } from "@base-ui/react/slider";
import { useId, useState, type ReactNode } from "react";
import { Segmented } from "@/components/home/segmented";
import { Icon as SiteIcon } from "@/components/site/icons";
import {
  DEFAULT_ICON_STYLE,
  WEIGHT_MAX,
  WEIGHT_MIN,
  type IconColor,
  type IconCorners,
  type IconLine,
  type IconStyle,
  type IconVariant,
} from "@/lib/icon-engine";
import { cn } from "@/lib/utils";
import { Switch } from "@/registry/dahomey/ui/switch";

const VARIANTS = [
  { value: "outline", label: "Contour" },
  { value: "filled", label: "Plein" },
  { value: "duotone", label: "Duo" },
] as const satisfies readonly { value: IconVariant; label: string }[];

const CORNERS = [
  { value: "round", label: "Arrondis" },
  { value: "sharp", label: "Vifs" },
] as const satisfies readonly { value: IconCorners; label: string }[];

const LINES = [
  { value: "solid", label: "Plein" },
  { value: "dashed", label: "Tirets" },
  { value: "dotted", label: "Points" },
] as const satisfies readonly { value: IconLine; label: string }[];

const SIZES = ["16", "20", "24", "32", "48"] as const;

type Swatch = { value: IconColor; label: string; swatch: string };

/** Stroke colour: the text colour (the theme's foreground) or a brand colour. */
const STROKE_COLORS: Swatch[] = [
  { value: "currentColor", label: "Couleur du texte", swatch: "var(--foreground)" },
  { value: "primary", label: "Primaire du thème", swatch: "var(--primary)" },
  { value: "brand-2", label: "Deuxième couleur du thème", swatch: "var(--brand-2)" },
  { value: "brand-3", label: "Troisième couleur du thème", swatch: "var(--brand-3)" },
];

/** Fill colour of the duotone layer. */
const FILL_COLORS: Swatch[] = [
  { value: "foreground", label: "Fond couleur du texte", swatch: "var(--foreground)" },
  { value: "primary", label: "Fond primaire du thème", swatch: "var(--primary)" },
  { value: "brand-2", label: "Fond deuxième couleur du thème", swatch: "var(--brand-2)" },
  { value: "brand-3", label: "Fond troisième couleur du thème", swatch: "var(--brand-3)" },
];

/**
 * What the icons shown follow: a reason disables a setting that does nothing on
 * them; a weight hint says how the weight applies (a set's own weights).
 */
export type DockLimits = Partial<Record<"corners" | "line" | "weightHint", string | null>>;

const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

function Field({
  label,
  note,
  children,
  className,
}: {
  label: string;
  /** A short reason shown when the setting does not apply. */
  note?: string | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid min-w-0 gap-1", className)}>
      <span className="text-[10px] font-semibold tracking-[0.06em] text-[var(--faint)] uppercase">{label}</span>
      {children}
      {note && (
        <span className="max-w-[18ch] text-[11px] leading-tight text-muted-foreground" data-testid="dock-note">
          {note}
        </span>
      )}
    </div>
  );
}

/** Theme swatches and a custom colour, as one radio group. */
function ColorField({
  label,
  swatches,
  value,
  fallback,
  onChange,
}: {
  label: string;
  swatches: Swatch[];
  value: IconColor;
  /** The picker's starting colour, before any custom choice. */
  fallback: string;
  onChange: (value: IconColor) => void;
}) {
  const custom = isHex(value) ? value : null;
  return (
    <div role="radiogroup" aria-label={label} className="flex h-8 items-center gap-1.5">
      {swatches.map((c, i) => (
        <button
          key={c.value}
          type="button"
          role="radio"
          aria-checked={value === c.value}
          // Roving focus: Tab reaches the checked colour, arrows move between them.
          tabIndex={value === c.value || (i === 0 && !swatches.some((o) => o.value === value)) ? 0 : -1}
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const next = (i + step + swatches.length) % swatches.length;
            onChange(swatches[next].value);
            (e.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[next])?.focus();
          }}
          aria-label={c.label}
          title={c.label}
          onClick={() => onChange(c.value)}
          className="grid size-6 place-items-center rounded-full ring-offset-2 ring-offset-surface-1 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:ring-2 aria-checked:ring-foreground"
        >
          <span className="size-5 rounded-full ring-1 ring-border" style={{ background: c.swatch }} />
        </button>
      ))}
      <label
        title={`${label} : couleur personnalisée`}
        className={cn(
          "relative grid size-6 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-surface-1 focus-within:ring-2 focus-within:ring-ring",
          custom && "ring-2 ring-foreground",
        )}
      >
        <span
          className="grid size-5 place-items-center rounded-full bg-surface-3 ring-1 ring-border"
          style={custom ? { background: custom } : undefined}
        >
          {!custom && <SiteIcon name="plus" className="size-3 text-muted-foreground" />}
        </span>
        <input
          type="color"
          aria-label={`${label} : couleur personnalisée`}
          value={custom ?? fallback}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

/** Floating style dock: every setting applies to every icon of the page at once. */
export function StyleDock({
  style,
  onChange,
  limits = {},
}: {
  style: IconStyle;
  onChange: (style: IconStyle) => void;
  /** Settings the icons shown do not follow, with the reason. */
  limits?: DockLimits;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const set = <K extends keyof IconStyle>(key: K, value: IconStyle[K]) => onChange({ ...style, [key]: value });
  const changed = (Object.keys(DEFAULT_ICON_STYLE) as (keyof IconStyle)[]).some((k) => style[k] !== DEFAULT_ICON_STYLE[k]);

  return (
    <div className="pointer-events-none sticky bottom-3 z-30 mt-6 flex justify-center px-1" data-testid="style-dock">
      <div className="pointer-events-auto w-full max-w-full rounded-[14px] bg-surface-1 p-2 shadow-[0_18px_48px_rgb(0_0_0/0.28)] ring-1 ring-border lg:w-auto">
        {/* Below 1024px the controls fold behind a button. */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="flex h-9 flex-1 items-center gap-2 rounded-lg bg-surface-2 px-3 text-left text-[13px] font-medium"
          >
            <SiteIcon name="palette" className="text-primary" />
            Style des icônes
            <span className="ml-auto truncate text-xs font-normal text-muted-foreground">
              {VARIANTS.find((v) => v.value === style.variant)?.label} · {style.weight} · {style.size} px
            </span>
            <SiteIcon name="chev" className="size-3.5 text-[var(--faint)]" />
          </button>
        </div>

        <div
          id={panelId}
          className={cn(
            "grid grid-cols-2 gap-x-4 gap-y-3 p-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-end lg:justify-center lg:gap-x-4 lg:gap-y-2 lg:p-1.5",
            !open && "max-lg:hidden",
          )}
        >
          <Field label="Style">
            <Segmented label="Style" options={VARIANTS} value={style.variant} onChange={(v) => set("variant", v)} />
          </Field>

          <Field label={`Graisse ${style.weight.toFixed(2).replace(/0$/, "")}`} note={limits.weightHint} className="lg:w-[132px]">
            <Slider.Root
              value={style.weight}
              min={WEIGHT_MIN}
              max={WEIGHT_MAX}
              step={0.25}
              onValueChange={(value) => set("weight", Array.isArray(value) ? value[0] : value)}
              aria-label="Graisse du trait"
              className="flex h-[32px] items-center"
            >
              <Slider.Control className="flex h-full w-full touch-none items-center">
                <Slider.Track className="relative h-1 w-full rounded-full bg-surface-3">
                  <Slider.Indicator className="rounded-full bg-primary" />
                  <Slider.Thumb
                    aria-label="Graisse du trait"
                    className="size-4 rounded-full bg-foreground ring-4 ring-surface-1 outline-none focus-visible:ring-ring"
                  />
                </Slider.Track>
              </Slider.Control>
            </Slider.Root>
          </Field>

          <Field label="Coins" note={limits.corners}>
            <Segmented
              label="Coins"
              options={CORNERS}
              value={style.corners}
              disabled={Boolean(limits.corners)}
              onChange={(v) => set("corners", v)}
            />
          </Field>

          <Field label="Ligne" note={limits.line}>
            <Segmented label="Ligne" options={LINES} value={style.line} disabled={Boolean(limits.line)} onChange={(v) => set("line", v)} />
          </Field>

          <Field label="Taille">
            <Segmented
              label="Taille en pixels"
              mono
              options={SIZES.map((s) => ({ value: s, label: s }))}
              value={String(style.size) as (typeof SIZES)[number]}
              onChange={(v) => set("size", Number(v))}
            />
          </Field>

          <Field label="Trait">
            <ColorField
              label="Couleur du trait"
              swatches={STROKE_COLORS}
              value={style.color}
              fallback="#c4521a"
              onChange={(color) => set("color", color)}
            />
          </Field>

          <Field label="Fond">
            <ColorField
              label="Couleur du fond duo"
              swatches={FILL_COLORS}
              value={style.secondaryColor}
              fallback="#6f60e6"
              // The fill colour shows in the Duo style: choosing one switches to it.
              onChange={(secondaryColor) => onChange({ ...style, secondaryColor, variant: "duotone" })}
            />
          </Field>

          <Field label="Dégradé">
            <span className="flex h-8 items-center">
              <Switch
                checked={style.gradient}
                onCheckedChange={(checked) => set("gradient", checked)}
                aria-label="Dégradé primaire vers deuxième couleur"
              />
            </span>
          </Field>

          <div className="col-span-full flex lg:col-auto">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_ICON_STYLE)}
              disabled={!changed}
              className="h-8 rounded-md px-2.5 text-xs text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
