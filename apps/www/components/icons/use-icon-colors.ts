"use client";

import { useMemo } from "react";
import type { IconColors } from "@/lib/icon-engine";
import { PRESETS } from "@/lib/theme/presets";
import { useTheme } from "@/lib/theme/theme-provider";

/** The current theme's colours, written into copied and downloaded SVG as fallbacks. */
export function useIconColors(): IconColors {
  const { mode, preset, custom } = useTheme();
  return useMemo(() => {
    const palette = custom ?? PRESETS[preset][mode];
    return {
      foreground: mode === "dark" ? "#f5f6f0" : "#171714",
      primary: palette.primary,
      brand2: palette.brand2,
      brand3: palette.brand3,
    };
  }, [mode, preset, custom]);
}
