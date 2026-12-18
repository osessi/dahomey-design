"use client";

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
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-medium text-sm whitespace-nowrap outline-none select-none transition-[background-color,color,scale,opacity] duration-150 ease-out active:not-aria-disabled:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 data-loading:select-none data-loading:text-transparent motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    defaultVariants: { size: "default", variant: "default" },
    variants: {
      size: {
        default: "h-8 px-3",
        xs: "h-6 gap-1 rounded-sm px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-7 gap-1.5 rounded-sm px-2.5 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 px-3.5",
        xl: "h-10 rounded-lg px-4 text-[15px]",
        icon: "size-8 px-0",
        "icon-xs": "size-6 rounded-sm px-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-7 rounded-sm px-0",
        "icon-lg": "size-9 px-0",
        "icon-xl": "size-10 rounded-lg px-0 [&_svg:not([class*='size-'])]:size-5",
      },
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]",
        destructive: "bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--destructive),black_12%)]",
        "destructive-outline":
          "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[color-mix(in_srgb,var(--destructive)_65%,var(--foreground))] hover:bg-[color-mix(in_srgb,var(--destructive)_20%,transparent)]",
        ghost: "bg-transparent text-foreground hover:bg-accent aria-expanded:bg-accent data-pressed:bg-accent",
        link: "h-auto bg-transparent px-1 text-foreground underline-offset-4 hover:underline",
        outline: "bg-accent text-foreground hover:bg-[color-mix(in_srgb,var(--accent),var(--foreground)_8%)] aria-expanded:bg-[color-mix(in_srgb,var(--accent),var(--foreground)_8%)]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--secondary),var(--foreground)_8%)]",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({ className, variant, size, render, children, loading = false, disabled, ...props }: ButtonProps): React.ReactElement {
  const defaultProps = {
    children: (
      <>
        {children}
        {loading && <Spinner className="pointer-events-none absolute text-current" data-slot="button-loading-indicator" />}
      </>
    ),
    className: cn(buttonVariants({ size, variant }), loading && "[&>*:not([data-slot=button-loading-indicator])]:opacity-0", className),
    "aria-disabled": loading || undefined,
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: Boolean(loading || disabled),
    type: render ? undefined : ("button" as const),
  };
  return useRender({ defaultTagName: "button", props: mergeProps<"button">(defaultProps, props), render });
}
