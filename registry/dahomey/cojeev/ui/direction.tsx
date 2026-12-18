"use client"

/**
 * Direction, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/direction.css";
import * as React from "react"
import { DirectionProvider } from "@radix-ui/react-direction"
export type DirectionProps=React.ComponentProps<"div"> & { dir?:"ltr"|"rtl" }
export function Direction({dir="rtl",children,...props}:DirectionProps){return <DirectionProvider dir={dir}><div data-slot="direction" dir={dir} {...props}>{children}</div></DirectionProvider>}
export { DirectionProvider }
