"use client"

/**
 * Kbd, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/morph.css";
import "../styles/flow-press.css";
import "../styles/kbd.css";
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { useMorph } from "../motion/use-morph"

const KbdVariants=cva("v-kbd [display:inline-block] [padding:2px_var(--s-2)] [border-radius:var(--r-xs)] [background:var(--v-beige)] [border-bottom:2px_solid_var(--v-border)] [font-size:var(--fs-caps)] [font-weight:var(--fw-semibold)]",{variants:{variant:{"default":""},size:{"default":""}},defaultVariants:{variant:"default",size:"default"}})
export type KbdProps=React.ComponentProps<"kbd"> & VariantProps<typeof KbdVariants> & { as?:React.ElementType }
export function Kbd({as:Tag="kbd",className,variant,size,ref,...props}:KbdProps){const ownedRef=useMorph<HTMLElement>("pills",ref);return <Tag ref={ownedRef} data-slot="kbd" data-part="root" className={cn(KbdVariants({variant,size}),className)} {...props}/>}
