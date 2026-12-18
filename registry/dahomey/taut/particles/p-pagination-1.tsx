"use client";

/**
 * p-pagination-1, from Taut UI (https://taut-ui.com).
 * Copyright (c) 2026 Williamlp-dev. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

const pages = [1, 2, 3, 4, 5];

export default function Particle() {
  const [page, setPage] = React.useState(2);

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            render={<button disabled={page === 1} type="button" />}
          />
        </PaginationItem>
        {pages.map((item) => (
          <PaginationItem key={item}>
            <PaginationLink
              isActive={item === page}
              onClick={() => setPage(item)}
              render={<button type="button" />}
            >
              {item}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            onClick={() =>
              setPage((current) => Math.min(pages.length, current + 1))
            }
            render={<button disabled={page === pages.length} type="button" />}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
