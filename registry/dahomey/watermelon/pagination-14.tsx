/**
 * Pagination avec choix de page, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronLeft as IconChevronLeft, ChevronRight as IconChevronRight, ChevronsLeft as IconChevronsLeft, ChevronsRight as IconChevronsRight } from "lucide-react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from './primitives/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/dahomey/select';

const Pagination14 = () => {
  return (
    <Pagination className="py-2">
      <PaginationContent className="mx-auto w-fit gap-2 rounded-xl border border-border bg-surface-1 p-1.5 max-sm:flex-wrap max-sm:justify-center">
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Start"
            size="icon"
            className="rounded-xl border-none bg-surface-1 transition-all hover:bg-surface-2 active:scale-95"
          >
            <IconChevronsLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Prev"
            size="icon"
            className="rounded-xl border-none transition-all hover:bg-surface-1 active:scale-95"
          >
            <IconChevronLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>

        <PaginationItem className="mx-1 flex items-center gap-2 rounded-xl border border-border bg-surface-1 px-3 whitespace-nowrap">
          <span className="shrink-0 text-[10px] font-bold tracking-tight text-muted-foreground uppercase">
            Page
          </span>
          <Select defaultValue={String(1)} aria-label="Jump to page">
            <SelectTrigger
              id="jump-page"
              className="h-7 w-fit min-w-[40px] border-none px-0 font-bold text-foreground shadow-none focus:ring-0 dark:bg-transparent dark:hover:bg-transparent"
              aria-label="Choose page"
            >
              <SelectValue placeholder="1" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((page) => (
                <SelectItem
                  key={page}
                  value={String(page)}
                  className="rounded-lg"
                >
                  {page}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="shrink-0 text-[10px] font-bold text-muted-foreground">
            / 10
          </span>
        </PaginationItem>

        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Next"
            size="icon"
            className="rounded-xl border-none transition-all hover:bg-surface-1 active:scale-95"
          >
            <IconChevronRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="End"
            size="icon"
            className="rounded-xl border-none bg-surface-1 transition-all hover:bg-surface-2 active:scale-95"
          >
            <IconChevronsRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination14;
