"use client";

/**
 * Collapsible Panel, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  DisclosurePanel as AriaDisclosurePanel,
  composeRenderProps,
  type DisclosurePanelProps,
} from "react-aria-components";
import { cn } from "./utils";

export const collapsibleChevronStyles =
  "shrink-0 text-muted-foreground transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] group-aria-expanded/trigger:rotate-180 group-aria-[expanded=false]/trigger:duration-180 motion-reduce:transition-none";

export function CollapsiblePanel({
  className,
  ...props
}: DisclosurePanelProps) {
  return (
    <AriaDisclosurePanel
      data-slot="collapsible-panel"
      {...props}
      className={composeRenderProps(className, (className) =>
        cn(
          "h-(--disclosure-panel-height) overflow-clip transition-[height,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] aria-hidden:opacity-0 aria-hidden:duration-180 motion-reduce:transition-none",
          className,
        ),
      )}
    />
  );
}
