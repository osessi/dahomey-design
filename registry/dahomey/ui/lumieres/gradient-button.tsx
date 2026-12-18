"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type GradientButtonVariant = "fill" | "outline" | "soft";
export type GradientButtonSize = "sm" | "md" | "lg";

/** The theme's colours, pulled slightly towards each other so the fill stays calm. */
const FROM = "var(--primary)";
const TO = "color-mix(in oklab, var(--brand-2, var(--primary)) 70%, var(--primary))";

const SIZES: Record<GradientButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-2 px-4 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2.5 px-6 text-[15px] [&_svg]:size-[18px]",
};

const BASE =
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap outline-none select-none transition-[background-position,transform,box-shadow,color] duration-500 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 forced-colors:border forced-colors:border-[ButtonText]";

const VARIANTS: Record<GradientButtonVariant, { className: string; style: React.CSSProperties }> = {
  // A two-colour fill that slides a little on hover, a light top edge, no coloured shadow.
  fill: {
    className: "bg-[length:200%_100%] bg-[position:0%_50%] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.12)] hover:bg-[position:100%_50%]",
    style: { backgroundImage: `linear-gradient(100deg, ${FROM}, ${TO}, ${FROM})` },
  },
  // A gradient hairline, the label in the text colour.
  outline: {
    className: "border border-transparent bg-origin-border text-foreground [background-clip:padding-box,border-box] hover:bg-[position:0_0,100%_50%] bg-[length:100%_100%,200%_100%]",
    style: { backgroundImage: `linear-gradient(var(--background), var(--background)), linear-gradient(100deg, ${FROM}, ${TO}, ${FROM})` },
  },
  // A faint tint of the two colours, for a secondary action.
  soft: {
    className: "bg-[length:200%_100%] text-foreground hover:bg-[position:100%_50%]",
    style: {
      backgroundImage: `linear-gradient(100deg, color-mix(in oklab, ${FROM} 16%, transparent), color-mix(in oklab, ${TO} 16%, transparent), color-mix(in oklab, ${FROM} 16%, transparent))`,
    },
  },
};

type Common = { variant?: GradientButtonVariant; size?: GradientButtonSize; className?: string; children: React.ReactNode };
export type GradientButtonProps = Common &
  (({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>) | ({ href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>));

/**
 * A sober gradient button: the theme's primary drifting towards its second colour, a light top
 * edge, the fill sliding a little on hover. Fill, outline (a gradient hairline) or soft. A real
 * button, or a link with href; focus ring, disabled state, no coloured shadow.
 */
export function GradientButton({ variant = "fill", size = "md", className, children, ...props }: GradientButtonProps) {
  const v = VARIANTS[variant];
  const classes = cn(BASE, SIZES[size], v.className, className);
  if ("href" in props && props.href !== undefined) {
    const { style, ...rest } = props as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} style={{ ...v.style, ...style }} {...rest}>
        {children}
      </a>
    );
  }
  const { style, type = "button", ...rest } = props as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={type} className={classes} style={{ ...v.style, ...style }} {...rest}>
      {children}
    </button>
  );
}
