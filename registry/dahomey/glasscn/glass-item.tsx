"use client";

/**
 * Glass Item, from glasscn (https://glasscn-components.vercel.app).
 * Copyright (c) 2026 Alex Kostyniuk. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FrostGlassVariantProp, glassVariantStyles } from "./lib/glass-variants";
import { cn } from "@/lib/utils";

import { Item } from "./ui/item";
import { LiquidGlass } from "./liquid-glass";

type GlassItemProps = React.ComponentProps<typeof Item> & FrostGlassVariantProp;

function GlassItem({ className, glassVariant = "liquid-refract", ...props }: GlassItemProps) {
  if (glassVariant === "liquid-refract") {
    return (
      <LiquidGlass className="rounded-2xl">
        <Item
          data-slot="glass-item"
          data-glass-variant={glassVariant}
          className={cn("text-foreground border-0 bg-transparent shadow-none", className)}
          {...props}
        />
      </LiquidGlass>
    );
  }

  return (
    <Item
      data-slot="glass-item"
      data-glass-variant={glassVariant}
      className={cn("text-foreground", glassVariantStyles[glassVariant], className)}
      {...props}
    />
  );
}

export { GlassItem };
