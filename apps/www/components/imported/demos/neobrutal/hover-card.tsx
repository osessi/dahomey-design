"use client";

/**
 * Hover card demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ArrowUpRight } from "lucide-react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/dahomey/neobrutal/hover-card";

export default function HoverCardDemo() {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="#"
        className="inline-flex items-center gap-2 font-bold underline decoration-2 underline-offset-4"
      >
        Explore the component registry
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-primary-foreground/70">
              Lagune Studio
            </p>
            <h3 className="mt-1 text-lg font-bold">Editable components</h3>
          </div>
          <span className="rounded-[6px] border-2 border-foreground bg-primary px-2 py-1 text-xs font-bold text-primary-foreground">
            Ready
          </span>
        </div>
        <p className="mt-3 text-sm leading-6">
          Install accessible components, themes, and templates through one registry.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t-2 border-foreground pt-3 text-center text-xs">
          <div>
            <strong className="block text-base font-bold">Editable</strong>source
          </div>
          <div>
            <strong className="block text-base font-bold">Light + dark</strong>themes
          </div>
          <div>
            <strong className="block text-base font-bold">Page</strong>templates
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
