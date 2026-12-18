"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { PRESETS, type Palette } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";
import { Badge } from "@/registry/dahomey/ui/badge";
import { buttonVariants } from "@/registry/dahomey/ui/button";
import { Switch } from "@/registry/dahomey/ui/switch";
import { PaletteIcon } from "@/app/[locale]/pro/icons";

// `token`: the swatch reads the live variable, already right before hydration.
const FIELDS: { key: keyof Palette; label: string; token: string }[] = [
  { key: "primary", label: "Couleur primaire", token: "var(--primary)" },
  { key: "brand2", label: "Couleur secondaire", token: "var(--brand-2)" },
  { key: "brand3", label: "Couleur tertiaire", token: "var(--brand-3)" },
];

const tag = (color: string) =>
  ({
    // The tint carries the colour; the text stays in the foreground so it reads with any brand colour.
    background: `color-mix(in srgb, ${color} 16%, transparent)`,
    color: "var(--foreground)",
  }) as CSSProperties;

/**
 * Live demo of the custom palette: three pickers that recolour the whole site.
 * `preview={false}` drops the small preview strip where a larger preview sits beside.
 */
export function PaletteTile({ className, preview = true }: { className?: string; preview?: boolean }) {
  const t = useTranslations("palette");
  const { mode, preset, custom, setCustom } = useTheme();
  const palette = custom ?? PRESETS[preset][mode];

  return (
    <div className={cn("flex flex-col gap-3 rounded-xl bg-surface-2 p-4 transition-colors duration-400 min-[560px]:col-span-2", className)}>
      <h3 className="flex items-center gap-2 text-[13.5px] font-semibold">
        <PaletteIcon className="size-4 text-primary" />
        {t("title")}
        <Badge variant="silver" className="ms-auto">
          Pro
        </Badge>
      </h3>
      <div className="flex items-center gap-2">
        {FIELDS.map(({ key, token }) => (
          <label
            key={key}
            title={t(key)}
            className="dahomey-silver block size-11 cursor-pointer rounded-[10px] transition-transform duration-150 hover:-translate-y-0.5 has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-surface-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            style={{ background: token }}
          >
            <span className="sr-only">{t(key)}</span>
            <input
              type="color"
              value={palette[key]}
              onChange={(event) => setCustom({ ...palette, [key]: event.target.value })}
              className="sr-only"
            />
          </label>
        ))}
        <div className="ms-auto grid justify-items-end gap-0.5">
          <span className="text-end font-mono text-xs leading-relaxed text-muted-foreground">
            {palette.primary}
            <br />
            {palette.brand2}
            <br />
            {palette.brand3}
          </span>
        </div>
      </div>
      <p className="text-[12.5px] text-muted-foreground">
        {t("lead")}
        {custom && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => setCustom(null)}
              className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            >
              {t("reset")}
            </button>
          </>
        )}
      </p>
      {preview && (
        <div className="mt-auto flex items-center gap-2 rounded-[10px] bg-surface-3 p-2.5" aria-hidden>
          <span className={buttonVariants({ size: "sm", className: "pointer-events-none" })}>{t("primaryShort")}</span>
          <span className="inline-flex h-6 items-center rounded-md px-2.5 text-xs font-medium" style={tag("var(--brand-2)")}>
            {t("secondaryShort")}
          </span>
          <span className="inline-flex h-6 items-center rounded-md px-2.5 text-xs font-medium" style={tag("var(--brand-3)")}>
            {t("tertiaryShort")}
          </span>
          <Switch defaultChecked tabIndex={-1} className="pointer-events-none ms-auto" />
        </div>
      )}
    </div>
  );
}
