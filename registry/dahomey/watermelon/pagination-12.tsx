/**
 * Compteur de pages, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from './primitives/pagination';

const Pagination12 = () => {
  return (
    <Pagination>
      <PaginationContent className="w-full justify-between">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            className="rounded-lg border border-border px-3 transition-colors hover:bg-surface-2"
          />
        </PaginationItem>
        <PaginationItem className="rounded-full border border-border bg-surface-2 px-4 py-1.5 shadow-inner">
          <p
            className="text-muted-foreground/80 text-xs font-medium tracking-[0.2em] uppercase"
            aria-live="polite"
          >
            Page{' '}
            <span className="text-foreground font-mono text-sm font-bold tracking-normal">
              02
            </span>{' '}
            / <span className="text-foreground font-mono text-sm">05</span>
          </p>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href="#"
            className="rounded-lg border border-border px-3 transition-colors hover:bg-surface-2"
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination12;
