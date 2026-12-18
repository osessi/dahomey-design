/**
 * Pagination à page douce, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from './primitives/pagination';

const Pagination1 = () => {
  return (
    <Pagination className="py-2">
      <PaginationContent className="gap-3">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text="Back"
            className="px-3 transition-colors hover:bg-surface-2"
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            className="transition-all hover:bg-surface-1 active:scale-90"
          >
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            isActive
            className="!border-primary/50 scale-110 transition-all"
          >
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink
            href="#"
            className="transition-all hover:bg-surface-1 active:scale-90"
          >
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href="#"
            text="Next"
            className="px-3 transition-colors hover:bg-surface-2"
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination1;
