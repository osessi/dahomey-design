/**
 * Button, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cva } from "class-variance-authority";

const raisedPress =
  "shadow-[4px_4px_0_0_var(--foreground)] hover:not-data-disabled:translate-x-[3px] hover:not-data-disabled:translate-y-[3px] hover:not-data-disabled:shadow-[1px_1px_0_0_var(--foreground)] active:not-data-disabled:translate-x-[4px] active:not-data-disabled:translate-y-[4px] active:not-data-disabled:shadow-none";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-[6px] text-sm font-medium transition-[translate,box-shadow,background-color,color] duration-[140ms] ease-[ease] motion-reduce:transition-none gap-2 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: `text-primary-foreground bg-primary border-2 border-foreground ${raisedPress}`,
        outline: `bg-background text-foreground border-2 border-foreground ${raisedPress}`,
        ghost:
          "border-2 border-transparent bg-transparent text-foreground hover:border-foreground hover:bg-primary hover:text-primary-foreground",
        destructive: `bg-destructive text-[black] border-2 border-foreground ${raisedPress}`,
        link: "text-foreground underline-offset-4 hover:underline",
        noShadow: "text-primary-foreground bg-primary border-2 border-foreground",
        neutral: `bg-surface-1 text-foreground border-2 border-foreground ${raisedPress}`,
        reverse:
          "text-primary-foreground bg-primary border-2 border-foreground hover:not-data-disabled:translate-x-[-4px] hover:not-data-disabled:translate-y-[-4px] hover:not-data-disabled:shadow-[4px_4px_0_0_var(--foreground)] active:not-data-disabled:translate-x-0 active:not-data-disabled:translate-y-0 active:not-data-disabled:shadow-none",
      },
      size: {
        default: "h-10 px-4 py-2",
        xs: "h-7 px-2 text-xs",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "size-10",
        "icon-xs": "size-7",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export { buttonVariants };
