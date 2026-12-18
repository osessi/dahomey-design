/**
 * Précédent / suivant, from Watermelon UI (https://ui.watermelon.sh).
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

const Pagination11 = () => {
  return (
    <Pagination>
      <PaginationContent className="w-full justify-between gap-6 rounded-xl border border-dashed border-border bg-surface-1 px-2 py-2">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            className="rounded-xl border-[1.5px] border-brand-2/30 px-6 text-brand-2 transition-all hover:scale-105 hover:bg-surface-2 hover:text-brand-2"
            text="Previous"
          />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href="#"
            className="rounded-xl border-[1.5px] border-brand-2/30 px-6 text-brand-2 transition-all hover:scale-105 hover:bg-surface-2 hover:text-brand-2"
            text="Next Step"
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination11;
