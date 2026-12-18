'use client';

/**
 * Pagination, from Wideset (https://wideset.co).
 * Copyright 2026 Widelab. Apache-2.0 licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChevronLeftIcon, ChevronRightIcon } from "../../lib/icons";
import { useMemo } from 'react';
import { Button } from '../button/Button';
import { Select } from '../select/Select';
import { cn } from '../../lib/utils';

import { useDefaultMotion } from '../../lib/motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
import type { PaginationOverflowProps } from './Pagination.types';

const PaginationOverflow = ({
  className,
  prevLabel,
  nextLabel,
  ofLabel,
  defaultMotion,
  ...props
}: PaginationOverflowProps) => {
  const {
    localActivePage,
    pagesCount,
    onChange,
    prevLabel: contextPrevLabel,
    nextLabel: contextNextLabel,
    ofLabel: contextOfLabel,
    prevPageAriaLabel,
    nextPageAriaLabel,
    motion: paginationMotion,
  } = usePaginationContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
  const visiblePrevLabel = prevLabel ?? contextPrevLabel;
  const visibleNextLabel = nextLabel ?? contextNextLabel;

  const pageSelectOptions = useMemo(
    () =>
      Array.from({ length: pagesCount }).map((_, index) => ({
        label: `${index + 1}`,
        value: `${index + 1}`,
      })),
    [pagesCount],
  );

  return (
    <div
      data-slot="pagination-overflow"
      className={cn('gap-ws-9 ml-auto flex items-center', className)}
      {...props}
    >
      <Button
        aria-label={visiblePrevLabel ? undefined : prevPageAriaLabel}
        preset="ghost"
        size="sm"
        variant="secondary"
        defaultMotion={motion}
        disabled={localActivePage <= 1}
        onClick={() => onChange(localActivePage - 1)}
      >
        <Button.Icon icon={ChevronLeftIcon} />
        {visiblePrevLabel}
      </Button>

      <div className="gap-ws-7 flex items-center">
        <Select
          className="w-ws-21"
          options={pageSelectOptions}
          value={localActivePage.toString()}
          onValueChange={(value) => {
            onChange(+value);
          }}
          size="sm"
          defaultMotion={motion}
        />
        <span className="text-ws-static-base typography-label-sm whitespace-nowrap">
          {ofLabel ?? contextOfLabel} {pagesCount}
        </span>
      </div>

      <Button
        aria-label={visibleNextLabel ? undefined : nextPageAriaLabel}
        preset="ghost"
        size="sm"
        variant="secondary"
        defaultMotion={motion}
        disabled={localActivePage >= pagesCount}
        onClick={() => onChange(localActivePage + 1)}
      >
        {visibleNextLabel}
        <Button.Icon icon={ChevronRightIcon} />
      </Button>
    </div>
  );
};

PaginationOverflow.displayName = 'Pagination.Overflow';

export { PaginationOverflow };
