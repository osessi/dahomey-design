"use client"

/**
 * Clinical citation, from OrganUI (https://organui.com).
 * Copyright (c) 2026 OrganUI contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/dahomey/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../ui/hover-card"

/** A record an AI answer relies on: a result, a note, an image, a guideline. */
export type ClinicalSource = {
  id: string
  title: string
  /** The chip's text, such as "Troponin". Defaults to the title. */
  label?: string
  /** What it is, such as "Lab result", "ECG" or "Nursing note". */
  kind?: string
  /** An ISO 8601 date, or any text you want shown as the date. */
  date?: string
  /** A quote or summary of the part the answer relies on. */
  detail?: string
  /** Where to read it in your record. */
  href?: string
}

export function clinicalSourceMeta(source: ClinicalSource) {
  return [source.kind, source.date].filter(Boolean).join(" · ")
}

/**
 * A record cited in the sentence that relies on it. It opens on hover or
 * focus, as shadcn's Inline Citation does, and shows what the record says.
 */
export type ClinicalCitationProps = {
  /**
   * The record cited: `{ id, title, label?, kind?, date?, detail?, href? }`.
   * `label` is the chip's text, `detail` quotes the part relied on and
   * `href` opens it in your record.
   */
  source: ClinicalSource
  /** Classes for the chip. */
  className?: string
}

export function ClinicalCitation({ source, className }: ClinicalCitationProps) {
  const meta = clinicalSourceMeta(source)
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={10}
        closeDelay={100}
        render={
          <Button
            data-slot="clinical-citation"
            variant="secondary"
            size="xs"
            className={cn("mx-0.5", className)}
          />
        }
      >
        {source.label ?? source.title}
      </HoverCardTrigger>
      <HoverCardContent className="flex w-72 flex-col gap-1 text-sm">
        <div className="font-medium">{source.title}</div>
        {meta && <div className="text-xs text-muted-foreground">{meta}</div>}
        {source.detail && (
          <p className="text-muted-foreground">{source.detail}</p>
        )}
        {source.href && (
          <a
            href={source.href}
            className="w-fit rounded-sm text-xs text-muted-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Open in the record
          </a>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}
