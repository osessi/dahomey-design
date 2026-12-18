/**
 * Pagination avec extrémités, from Watermelon UI (https://ui.watermelon.sh).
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
import { cn } from '@/lib/utils';

const pages = [1, 2, 3];

const Pagination7 = () => {
  return (
    <Pagination>
      <PaginationContent className="mx-auto w-fit gap-1.5 rounded-xl bg-surface-2/50 p-1">
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="First page"
            size="icon"
            className="rounded-xl border-none bg-surface-1 transition-all hover:shadow-md"
          >
            <IconChevronsLeft className="size-4 text-foreground" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Previous"
            size="icon"
            className="rounded-xl border-none transition-all hover:bg-surface-1"
          >
            <IconChevronLeft className="size-4" />
          </PaginationLink>
        </PaginationItem>
        {pages.map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              href={`#${page}`}
              isActive={page === 2}
              className={cn(
                'rounded-xl font-semibold transition-all',
                page === 2
                  ? 'scale-105 transform'
                  : 'hover:bg-surface-1',
              )}
            >
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Next"
            size="icon"
            className="rounded-xl border-none transition-all hover:bg-surface-1"
          >
            <IconChevronRight className="size-4" />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            aria-label="Last page"
            size="icon"
            className="rounded-xl border-none bg-surface-1 transition-all hover:shadow-md"
          >
            <IconChevronsRight className="size-4 text-foreground" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination7;
