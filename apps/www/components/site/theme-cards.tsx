"use client";

import { useTranslations } from "next-intl";
import * as React from "react";
import { onColor } from "@/lib/theme/contrast";
import { PRESET_IDS, PRESETS, type Palette, type PresetId } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { PaletteTile } from "./palette-tile";
import { VerifiedBadge } from "./verified-badge";

/** One line per theme, in the Dahomey universe. */
export const PRESET_TAGLINES: Record<PresetId, string> = {
  laterite: "Terre d'Abomey",
  kente: "Tissage",
  ouidah: "Océan",
  encre: "Glace et argent",
  indigo: "Teinture d'Ifa",
  abomey: "Tentures royales",
  ganvie: "Lagune",
  sahel: "Sable et ocre",
  baobab: "Feuille et écorce",
  nuit: "Ciel de nuit",
};

/** « Choisir » on hover, « Actif » with the rosette on the selected card. */
function CardTag({ active, colour }: { active: boolean; colour: string }) {
  const t = useTranslations("themes");
  const ink = onColor(colour);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "dh-theme-tag inline-flex h-6 shrink-0 items-center gap-[5px] rounded-[6px] pe-2.5 ps-2 text-xs font-semibold whitespace-nowrap",
        active ? "" : "bg-surface-3 ps-2.5 text-muted-foreground",
      )}
      // The rosette reads inverted on the tag: lobes in the text colour, check in the card colour.
      style={active ? ({ background: colour, color: ink, "--primary": ink, "--primary-foreground": colour } as React.CSSProperties) : undefined}
    >
      {active && <VerifiedBadge size={14} active />}
      {active ? t("active") : t("choose")}
    </span>
  );
}

function Swatches({ palette }: { palette: Palette }) {
  return (
    <span className="mb-3 flex gap-1" aria-hidden="true">
      <i className="block h-[34px] flex-[2] rounded-[6px] transition-colors duration-300" style={{ background: palette.primary }} />
      <i className="block h-[34px] flex-1 rounded-[6px] transition-colors duration-300" style={{ background: palette.brand2 }} />
      <i className="block h-[34px] flex-1 rounded-[6px] transition-colors duration-300" style={{ background: palette.brand3 }} />
    </span>
  );
}

const outline = "outline-2 outline-offset-2 outline-transparent transition-[background-color,outline-color] duration-250";

export function ThemeCards() {
  const t = useTranslations("themes");
  const { mode, preset, custom, setPreset } = useTheme();
  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
        {PRESET_IDS.map((id) => {
          const palette = PRESETS[id][mode];
          const active = !custom && id === preset;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              data-active={active || undefined}
              onClick={() => setPreset(id)}
              className={cn(
                "dh-theme-card cursor-pointer rounded-xl bg-surface-1 p-3 text-start hover:bg-surface-2 focus-visible:outline-ring",
                outline,
                active && "hover:bg-surface-1",
              )}
              style={active ? { outlineColor: palette.primary } : undefined}
            >
              <Swatches palette={palette} />
              <span className="flex h-6 items-center justify-between gap-2">
                <b className="truncate text-[13px] font-semibold">{PRESETS[id].label}</b>
                <CardTag active={active} colour={palette.primary} />
              </span>
              <span className="block truncate text-xs text-[var(--faint)]">{t(`taglines.${id}`)}</span>
            </button>
          );
        })}
      </div>

      <PaletteTile className="mt-2.5" />
    </div>
  );
}
