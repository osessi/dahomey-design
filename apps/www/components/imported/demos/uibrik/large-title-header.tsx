"use client";

/**
 * Large Title Header demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronLeft as IconChevronLeft, SquarePen as IconEdit } from "lucide-react";
import { LargeTitleHeader } from "@/registry/dahomey/uibrik/large-title-header/large-title-header";

const leading = <button type="button" className="flex h-10 cursor-pointer items-center gap-0.5 rounded-full pl-1.5 pr-3 text-[15px] text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-border">
  <IconChevronLeft size={20} strokeWidth={1.75} />
  Folders
</button>;

const trailing = <button type="button" aria-label="New note" className="grid size-10 cursor-pointer place-items-center rounded-full text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-border">
  <IconEdit size={19} strokeWidth={1.75} />
</button>;

export default function Preview() {
  return (
    <>
    <LargeTitleHeader
      title="Notes"
      align="center"
      largeSize={32}
      smallSize={17}
      barHeight={52}
      snap
      leading={leading}
      trailing={trailing}
    >
    </LargeTitleHeader>
    </>
  );
}
