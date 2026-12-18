/**
 * Popover de confirmation, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileWarningIcon, AlertTriangleIcon } from 'lucide-react';

import { Button } from '@/components/dahomey/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './primitives/popover';

const Popover7 = () => {
  return (
    <Popover>
      <PopoverTrigger asChild backdrop-blur-sm>
        <Button
          variant="outline"
          size="icon"
          className="group rounded-xl border-destructive/25 transition-all hover:bg-destructive/10 active:scale-95 dark:bg-transparent"
        >
          <FileWarningIcon className="size-4 text-destructive transition-transform group-hover:scale-110" />
          <span className="sr-only">Delete File</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="shadow-3xl w-72 rounded-xl border-border bg-surface-1 p-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative flex size-12 items-center justify-center rounded-xl border border-destructive/15 bg-destructive/10">
            <AlertTriangleIcon className="size-5 text-destructive" />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="text-xl font-bold tracking-tight text-foreground">
              Reset Session?
            </div>
            <p className="mx-auto max-w-[200px] text-xs leading-relaxed font-medium text-muted-foreground">
              This will clear all active session cookies and tracking data. This
              action is irreversible.
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-10 rounded-xl border-border text-xs font-bold text-muted-foreground"
            >
              Go Back
            </Button>
            <Button
              variant="secondary"
              className="h-10 rounded-xl border-none bg-destructive text-xs font-bold text-background shadow-destructive/20 hover:bg-destructive"
            >
              Reset
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Popover7;
