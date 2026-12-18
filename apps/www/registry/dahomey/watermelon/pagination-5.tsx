/**
 * Pagination en barre, from Watermelon UI (https://ui.watermelon.sh).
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
import { cn } from '@/lib/utils';

const pages = [1, 2, 3];

const Pagination5 = () => {
  return (
    <Pagination>
      <PaginationContent className="gap-0 divide-x divide-border overflow-hidden rounded-xl border bg-surface-1">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            className="h-10 rounded-none border-none px-4 transition-colors hover:bg-surface-2"
            text="Prev"
          />
        </PaginationItem>
        {pages.map((page) => {
          const isActive = page === 2;

          return (
            <PaginationItem key={page}>
              <PaginationLink
                href={`#${page}`}
                className={cn(
                  {
                    'bg-foreground text-background hover:bg-foreground/80 hover:text-background':
                      isActive,
                    'hover:bg-surface-2': !isActive,
                  },
                  'flex h-10 w-10 items-center justify-center rounded-none border-none transition-all',
                )}
                isActive={isActive}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          );
        })}
        <PaginationItem>
          <PaginationNext
            href="#"
            className="h-10 rounded-none border-none px-4 transition-colors hover:bg-surface-2"
            text="Next"
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pagination5;
