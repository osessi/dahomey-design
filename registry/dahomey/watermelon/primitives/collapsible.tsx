"use client";

/**
 * collapsible (Dahomey, on Base UI, with the shadcn/ui API), from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";

type AsChild = { asChild?: boolean; children?: React.ReactNode };

/** Radix's `asChild`: the child element becomes the rendered element (Base UI's `render`). */
function slot({ asChild, children }: AsChild) {
  return asChild && React.isValidElement(children) ? { render: children as React.ReactElement<Record<string, unknown>> } : { children };
}

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ asChild, children, ...props }: Omit<CollapsiblePrimitive.Trigger.Props, "children"> & AsChild) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} {...slot({ asChild, children })} />;
}

function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />;
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
