"use client";

/**
 * Link, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Link as AriaLink,
  composeRenderProps,
  type LinkProps,
} from "react-aria-components";
import { cn } from "./utils";

export function Link({ className, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      data-slot="link"
      className={composeRenderProps(className, (className) =>
        cn(
          "cursor-pointer rounded-sm font-medium text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))] underline underline-offset-4 wrap-anywhere box-decoration-clone transition-[color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-[color-mix(in_oklab,var(--primary)_68%,var(--foreground))] focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:ring-3 focus-visible:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent disabled:cursor-default disabled:opacity-50",
          className,
        ),
      )}
    />
  );
}
