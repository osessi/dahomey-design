"use client";

import { useTranslations } from "next-intl";
import { memo, useCallback, useState, type CSSProperties, type MouseEvent } from "react";
import { Icon } from "@/components/home/icons";
import { Segmented } from "@/components/home/segmented";
import { withThemeTransition } from "@/components/home/theme-transition";
import { VerifiedBadge } from "@/components/site/verified-badge";
import { onColor } from "@/lib/theme/contrast";
import { PRESET_IDS, PRESETS, type Mode, type Palette, type PresetId } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { PaletteStrip } from "./palette-strip";
import { ContrastChip, ThemeExport } from "./theme-export";
import { ThemeScene } from "./theme-scene";
import "./themes.css";

export type PreviewMode = "site" | Mode;

export function usePreviewOptions() {
  const t = useTranslations("themesPage");
  return [
    { value: "site" as const, label: t("site"), title: t("followSite") },
    { value: "light" as const, label: <><Icon name="sun" className="size-3.5" />{t("light")}</> },
    { value: "dark" as const, label: <><Icon name="moon" className="size-3.5" />{t("dark")}</> },
  ];
}

/*
 * Which tile is active, and its colours in the site's mode, come from <html>
 * (`data-preset`, `data-theme`, and an inline `--primary` for a custom
 * palette), which the head script sets before the first paint. React state
 * only knows them after hydration, so the visible state is CSS.
 */
const GALLERY_CSS = PRESET_IDS.map((id) => {
  const tile = `[data-tile="${id}"]`;
  const vars = (p: Palette) => `--tile-primary:${p.primary};--tile-ink:${onColor(p.primary)}`;
  const active = `html[data-preset="${id}"]:not([style*="--primary"]) ${tile}`;
  return [
    `${tile}{${vars(PRESETS[id].dark)}}`,
    `html[data-theme="light"] ${tile}{${vars(PRESETS[id].light)}}`,
    `${active}{outline-color:var(--tile-primary)}`,
    `${active}:hover{background:var(--surface-1)}`,
    `${active} .dh-tag-on{display:inline-flex}`,
    `${active} .dh-tag-off{display:none}`,
  ].join("");
}).join("");

/** The ten themes side by side, each a live scene in its own tokens. */
export function ThemeGallery() {
  const t = useTranslations("themesPage");
  const previewOptions = usePreviewOptions();
  const { preset, custom, setPreset } = useTheme();
  const [preview, setPreview] = useState<PreviewMode>("site");
  const sceneMode = preview === "site" ? null : preview;
  const pick = useCallback((id: PresetId, e: MouseEvent) => withThemeTransition(() => setPreset(id), e), [setPreset]);

  return (
    <div className="dh-wide not-prose my-6 grid gap-3">
      <style href="dh-theme-gallery" precedence="default">
        {GALLERY_CSS}
      </style>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-1 px-3.5 py-2.5">
        <p className="text-[13px] text-muted-foreground">
          {t.rich("galleryCount", { count: PRESET_IDS.length, b: (chunks) => <b className="font-medium text-foreground">{chunks}</b> })}
        </p>
        <Segmented label={t("galleryPreview")} className="ms-auto max-sm:ms-0" value={preview} onChange={setPreview} options={previewOptions} />
      </div>

      <ul role="list" className="grid items-start gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))]" aria-label={t("themes")}>
        {PRESET_IDS.map((id) => (
          <ThemeTile key={id} id={id} active={!custom && preset === id} sceneMode={sceneMode} onPick={pick} />
        ))}
      </ul>
    </div>
  );
}

const tag = "h-6 shrink-0 items-center gap-[5px] rounded-[6px] text-xs font-semibold whitespace-nowrap";

const ThemeTile = memo(function ThemeTile({
  id,
  active,
  sceneMode,
  onPick,
}: {
  id: PresetId;
  /** React's view of the active theme: right after hydration, used for ARIA only. */
  active: boolean;
  sceneMode: Mode | null;
  onPick: (id: PresetId, e: MouseEvent) => void;
}) {
  const t = useTranslations("themesPage");
  const tc = useTranslations("themes");
  const { label } = PRESETS[id];
  const palettes = sceneMode ? { light: PRESETS[id][sceneMode], dark: PRESETS[id][sceneMode] } : PRESETS[id];
  return (
    <li
      data-tile={id}
      data-testid={`theme-tile-${id}`}
      className="dh-tile relative rounded-xl bg-surface-1 p-2 outline-2 outline-offset-2 outline-transparent transition-[background-color,outline-color] duration-250 hover:bg-surface-2"
    >
      {/* The whole tile picks the theme: the button's ::after covers it, the controls below sit above. */}
      <button
        type="button"
        aria-pressed={active}
        onClick={(e) => onPick(id, e)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-1.5 pt-1 pb-2.5 text-start outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
      >
        <span className="min-w-0">
          <b className="block text-sm font-semibold">{label}</b>{" "}
          <span className="block truncate text-xs text-[var(--faint)]">{tc(`taglines.${id}`)}</span>
        </span>
        {/* « Actif » with the rosette, inverted on the theme colour; CSS shows it on the active tile. */}
        <span
          aria-hidden="true"
          className={cn("dh-tag-on pe-2.5 ps-2", tag)}
          style={{ background: "var(--tile-primary)", color: "var(--tile-ink)", "--primary": "var(--tile-ink)", "--primary-foreground": "var(--tile-primary)" } as CSSProperties}
        >
          <VerifiedBadge size={14} animate={false} />
          {t("active")}
        </span>
        <span aria-hidden="true" className={cn("dh-tag-off inline-flex bg-surface-3 px-2.5 text-muted-foreground", tag)}>
          {t("choose")}
        </span>
      </button>

      <ThemeScene preset={id} mode={sceneMode} inert />

      <div className="relative z-10 mt-2 grid gap-2">
        <PaletteStrip palettes={palettes} name={label} />
        <ThemeExport source={{ preset: id }} name={label} lead={<ContrastChip light={palettes.light.primary} dark={palettes.dark.primary} />} />
      </div>
    </li>
  );
});
