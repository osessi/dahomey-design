/**
 * Part of the primitives devl items are built with, written for Dahomey Design on Base UI.
 * Same component names and props as the kit devl calls (button, menu, select…), Dahomey's
 * look: surfaces by tint, radii 6/8/12, no shadows. Not coss ui code. MIT, Dahomey Design.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { cn } from "@/lib/utils";

const tint = (token: string) => `bg-[color-mix(in_srgb,var(--${token})_14%,transparent)] text-[color-mix(in_srgb,var(--${token})_65%,var(--foreground))]`;

export const badgeVariants = cva(
  "relative inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-sm font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    defaultVariants: { size: "default", variant: "default" },
    variants: {
      size: {
        sm: "h-5 px-1.5 text-[11px]",
        default: "h-[22px] px-2 text-xs",
        lg: "h-6 px-2.5 text-xs",
      },
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-accent text-accent-foreground",
        outline: "bg-transparent text-foreground ring-1 ring-inset ring-border",
        success: tint("brand-3"),
        info: tint("brand-2"),
        warning: tint("primary"),
        error: tint("destructive"),
        destructive: tint("destructive"),
      },
    },
  },
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: VariantProps<typeof badgeVariants>["size"];
}

export function Badge({ className, variant, size, render, ...props }: BadgeProps): React.ReactElement {
  const defaultProps = { className: cn(badgeVariants({ size, variant }), className), "data-slot": "badge" };
  return useRender({ defaultTagName: "span", props: mergeProps<"span">(defaultProps, props), render });
}
