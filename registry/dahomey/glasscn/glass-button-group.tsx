"use client";

/**
 * Glass Button Group, from glasscn (https://glasscn-components.vercel.app).
 * Copyright (c) 2026 Alex Kostyniuk. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { type FrostGlassVariantProp, glassVariantStyles } from "./lib/glass-variants";
import { cn } from "@/lib/utils";

import { ButtonGroup } from "./ui/button-group";
import { LiquidGlass } from "./liquid-glass";

type GlassButtonGroupProps = React.ComponentProps<typeof ButtonGroup> & FrostGlassVariantProp;

function GlassButtonGroup({ className, glassVariant = "liquid-refract", children, ...props }: GlassButtonGroupProps) {
  if (glassVariant === "liquid-refract") {
    return (
      <LiquidGlass className={cn("", className)}>
        <ButtonGroup
          data-slot="glass-button-group"
          data-glass-variant={glassVariant}
          className={cn("bg-transparent", className)}
          {...props}
        >
          {children}
        </ButtonGroup>
      </LiquidGlass>
    );
  }

  return (
    <ButtonGroup
      data-slot="glass-button-group"
      data-glass-variant={glassVariant}
      className={cn("rounded-lg", glassVariantStyles[glassVariant], className)}
      {...props}
    >
      {children}
    </ButtonGroup>
  );
}

export { GlassButtonGroup };
