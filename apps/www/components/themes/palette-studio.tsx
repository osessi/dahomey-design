"use client";

import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";
import { Segmented } from "@/components/home/segmented";
import { CopyButton } from "@/components/site/copy-button";
import { PaletteTile } from "@/components/site/palette-tile";
import { themeCss, themeInstallCommand, themePrompt, type ThemeSource } from "@/lib/theme/export";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { usePreviewOptions, type PreviewMode } from "./theme-gallery";
import { PaletteStrip } from "./palette-strip";
import { ContrastChip } from "./theme-export";
import { ThemeScene } from "./theme-scene";
import "./themes.css";

const noop = () => () => {};
/** False in the server render and the hydration pass, true after. */
function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** The custom palette picker with a large live scene, and its CSS, prompt and command to copy. */
export function PaletteStudio() {
  const t = useTranslations("themesPage");
  const previewOptions = usePreviewOptions();
  const { preset, custom } = useTheme();
  const mounted = useMounted();
  const [preview, setPreview] = useState<PreviewMode>("site");
  const sceneMode = preview === "site" ? null : preview;
  const palettes = custom ? { light: custom, dark: custom } : sceneMode ? { light: PRESETS[preset][sceneMode], dark: PRESETS[preset][sceneMode] } : PRESETS[preset];
  const source: ThemeSource = custom ? { palette: custom } : { preset };
  const name = custom ? t("yourPaletteLower") : PRESETS[preset].label;
  // The theme and palette are only known after hydration: until then these keep their place, unseen.
  const later = mounted ? undefined : "invisible";

  return (
    <section aria-label={t("customPalette")} className="dh-wide not-prose my-6 grid gap-3 rounded-2xl bg-surface-1 p-2 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
        <PaletteTile className="min-[560px]:col-span-1" preview={false} />
        <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-2 rounded-xl bg-surface-2 p-3", later)}>
          <PaletteStrip palettes={palettes} name={name} />
          <ContrastChip light={palettes.light.primary} dark={palettes.dark.primary} />
          <div className="flex flex-wrap gap-1.5">
            <CopyButton text={() => themeCss(source)} label={t("copyCssOf", { name })} caption={t("copyCss")} />
            <CopyButton text={() => themePrompt(source)} label={t("copyPrompt")} caption={t("copyPrompt")} />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-surface-3 py-1 pe-1 ps-3">
            <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground" title={themeInstallCommand(source)}>
              {themeInstallCommand(source)}
            </code>
            <CopyButton text={themeInstallCommand(source)} label={t("copyInstall")} compact className="h-7" />
          </div>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2">
        <div className="flex flex-wrap items-center gap-2 px-1.5 pt-1">
          <p className={cn("text-[13px] text-muted-foreground", later)}>
            {t.rich("live", { name: custom ? t("yourPalette") : t("themeName", { name: PRESETS[preset].label }), b: (chunks) => <b className="font-medium text-foreground">{chunks}</b> })}
          </p>
          <Segmented label={t("palettePreview")} className="ms-auto" value={preview} onChange={setPreview} options={previewOptions} />
        </div>
        {/* Following the site, the scene inherits <html>'s tokens (custom palette included), right from the first paint. */}
        <ThemeScene preset={sceneMode ? preset : undefined} mode={sceneMode} palette={sceneMode ? custom : null} size="lg" />
      </div>
    </section>
  );
}
