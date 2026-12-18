"use client";

import { useTranslations } from "next-intl";
import type { MouseEvent } from "react";
import { type Mode, type PresetId } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";
import { Icon } from "./icons";
import { withThemeTransition } from "./theme-transition";

/** Theme setters wrapped in the circular reveal. */
export function useThemeActions() {
  const theme = useTheme();
  return {
    ...theme,
    pickPreset: (id: PresetId, e?: MouseEvent) => withThemeTransition(() => theme.setPreset(id), e),
    pickMode: (m: Mode, e?: MouseEvent) => withThemeTransition(() => theme.setMode(m), e),
  };
}

/** The two options of a light / dark switch, with their icons. */
export function useModeOptions() {
  const t = useTranslations("home.sig");
  return [
    {
      value: "dark" as const,
      label: (
        <>
          <Icon name="moon" className="size-3.5" />
          {t("dark")}
        </>
      ),
    },
    {
      value: "light" as const,
      label: (
        <>
          <Icon name="sun" className="size-3.5" />
          {t("light")}
        </>
      ),
    },
  ];
}
