"use client";

/**
 * Color Swatch, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ColorSwatch as AriaColorSwatch,
  type ColorSwatchProps,
  composeRenderProps,
} from "react-aria-components";
import { cn } from "./utils";

export function ColorSwatch({ className, style, ...props }: ColorSwatchProps) {
  return (
    <AriaColorSwatch
      {...props}
      data-slot="color-swatch"
      className={composeRenderProps(className, (className) =>
        cn(
          "size-9 shrink-0 rounded-md ring-1 ring-foreground/20 ring-inset",
          className,
        ),
      )}
      style={composeRenderProps(style, (style, { color }) => ({
        background: `linear-gradient(${color}, ${color}), repeating-conic-gradient(var(--border) 0% 25%, var(--background) 0% 50%) 50% / 12px 12px`,
        ...style,
      }))}
    />
  );
}
