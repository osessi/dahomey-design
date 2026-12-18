"use client";

import { memo, useState, type CSSProperties } from "react";
import { onColor } from "@/lib/theme/contrast";
import { PRESET_IDS, PRESETS, type Mode, type Palette, type PresetId } from "@/lib/theme/presets";
import { cn } from "@/lib/utils";
import { Badge } from "@/registry/dahomey/ui/badge";
import { Button } from "@/registry/dahomey/ui/button";
import { Card } from "@/registry/dahomey/ui/card";
import { FaLoader } from "@/registry/dahomey/ui/fa-loader";
import { Input } from "@/registry/dahomey/ui/input";
import { Switch } from "@/registry/dahomey/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/dahomey/ui/tabs";

/*
 * A scene takes its tokens from styles/tokens.css: `data-theme` and
 * `data-preset` on its root select the same rules as on <html>. A scene that
 * follows the site's mode carries no `data-theme`, so the light values of its
 * preset (only matched on one element with both attributes) are written here,
 * derived from presets.ts. `--ring` is re-declared so it follows the scene's
 * primary, not the one resolved on <html>.
 */
const SCENE_CSS = [
  ".dh-scene{--ring:var(--primary)}",
  ...PRESET_IDS.map((id) => {
    const p = PRESETS[id].light;
    return `[data-theme="light"] .dh-scene[data-scene-follow][data-preset="${id}"]{--primary:${p.primary};--primary-foreground:${onColor(p.primary)};--brand-2:${p.brand2};--brand-3:${p.brand3}}`;
  }),
].join("");

/** Inline variables for a custom palette: they win over the preset rules. */
export function paletteStyle(palette: Palette): CSSProperties {
  return {
    "--primary": palette.primary,
    "--primary-foreground": onColor(palette.primary),
    "--brand-2": palette.brand2,
    "--brand-3": palette.brand3,
  } as CSSProperties;
}

/** Fixed sample series for the stacked bars: one segment per brand colour. */
const WEEK = [
  ["L", 38, 22, 12],
  ["M", 46, 18, 16],
  ["M", 30, 26, 10],
  ["J", 52, 20, 18],
  ["V", 60, 24, 14],
  ["S", 42, 30, 20],
  ["D", 34, 16, 12],
] as const;
const SERIES = ["Primaire", "Secondaire", "Tertiaire"] as const;
const PEAK = Math.max(...WEEK.map(([, a, b, c]) => a + b + c));

function Bars({ tall = false }: { tall?: boolean }) {
  return (
    <div className={cn("flex items-end gap-1.5", tall ? "h-28" : "h-14")} aria-hidden="true">
      {WEEK.map(([day, a, b, c], i) => (
        <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <div
            className="flex w-full flex-col-reverse gap-px overflow-hidden rounded-[3px]"
            style={{ height: `${((a + b + c) / PEAK) * 100}%` }}
          >
            <i className="block bg-primary transition-colors duration-300" style={{ flex: a }} />
            <i className="block bg-brand-2 transition-colors duration-300" style={{ flex: b }} />
            <i className="block bg-brand-3 transition-colors duration-300" style={{ flex: c }} />
          </div>
          {tall && <span className="text-[10px] leading-none text-muted-foreground">{day}</span>}
        </div>
      ))}
    </div>
  );
}

function Stat({ tall }: { tall?: boolean }) {
  return (
    <Card size="sm" className="gap-2.5 px-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Série d&apos;exemple</p>
          <p className={cn("font-semibold tracking-[-0.02em]", tall ? "text-2xl" : "text-lg")}>Trois couleurs</p>
        </div>
        <Badge variant="tonal">Exemple</Badge>
      </div>
      <Bars tall={tall} />
      <div className="flex gap-3 text-[10.5px] text-muted-foreground" aria-hidden="true">
        {(["primary", "brand-2", "brand-3"] as const).map((v, i) => (
          <span key={v} className="inline-flex items-center gap-1">
            <i className="size-2 rounded-[2px]" style={{ background: `var(--${v})` }} />
            {SERIES[i]}
          </span>
        ))}
      </div>
    </Card>
  );
}

/** The same sample series as a list: the studio's second tab. */
function Details() {
  return (
    <Card size="sm" className="gap-2 px-3.5">
      <p className="text-[11px] text-muted-foreground">Série d&apos;exemple, totaux</p>
      <ul className="grid gap-1.5 text-[13px]">
        {SERIES.map((name, i) => (
          <li key={name} className="flex items-center gap-2">
            <i className="size-2.5 rounded-[3px]" style={{ background: `var(--${["primary", "brand-2", "brand-3"][i]})` }} />
            {name}
            <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
              {WEEK.reduce((sum, row) => sum + Number(row[i + 1]), 0)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export type ThemeSceneProps = {
  /** The preset whose tokens the scene uses; without it (and without `mode`), the scene inherits the site's. */
  preset?: PresetId;
  /** Light or dark; `null` follows the site's mode. */
  mode: Mode | null;
  /** A custom palette, applied over the preset. */
  palette?: Palette | null;
  /** `lg`: the large, two-column preview of the palette studio. */
  size?: "sm" | "lg";
  className?: string;
  inert?: boolean;
};

/** A small live page built from real Dahomey components, in one theme's tokens. */
export const ThemeScene = memo(function ThemeScene({ preset, mode, palette, size = "sm", className, inert }: ThemeSceneProps) {
  const lg = size === "lg";
  const [sent, setSent] = useState(false);
  return (
    <div
      data-preset={preset}
      data-theme={mode ?? undefined}
      data-scene-follow={preset && !mode ? "" : undefined}
      data-testid="theme-scene"
      inert={inert}
      style={palette ? paletteStyle(palette) : undefined}
      className={cn(
        "dh-scene grid gap-2.5 rounded-[10px] bg-background p-3 text-foreground transition-colors duration-300",
        lg && "gap-3 p-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        className,
      )}
    >
      <style href="dh-scene" precedence="default">
        {SCENE_CSS}
      </style>

      <Tabs defaultValue="apercu" className="min-w-0 content-start gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <TabsList className="h-8!">
            <TabsTrigger value="apercu" className="px-2.5 text-xs">
              Graphique
            </TabsTrigger>
            <TabsTrigger value="details" className="px-2.5 text-xs">
              Détails
            </TabsTrigger>
          </TabsList>
          <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <FaLoader size="sm" label="Chargement" />
            {lg && "Synchro"}
          </span>
        </div>
        <TabsContent value="apercu">
          <Stat tall={lg} />
        </TabsContent>
        <TabsContent value="details">
          <Details />
        </TabsContent>
      </Tabs>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5">
        {lg && (
          <Card size="sm" className="gap-2 px-3.5">
            <p className="text-sm font-semibold">Notifications</p>
            <label className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
              Nouvelles versions
              <Switch defaultChecked size="sm" />
            </label>
            <label className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
              Résumé hebdomadaire
              <Switch size="sm" />
            </label>
          </Card>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <Input aria-label="E-mail" placeholder="ton@email.com" className="h-8 text-xs md:text-xs" />
          <Button type="submit" size="sm">
            {sent ? "Inscrit" : "S’inscrire"}
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="xs">Valider</Button>
          <Button size="xs" variant="secondary">
            Secondaire
          </Button>
          <Button size="xs" variant="tonal">
            Tonal
          </Button>
          <Badge className="ml-auto">Nouveau</Badge>
        </div>
      </div>
    </div>
  );
});
