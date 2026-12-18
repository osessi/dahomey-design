/**
 * Popover d'offre, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DollarSignIcon } from 'lucide-react';

import { Badge } from '@/components/dahomey/badge';
import { Button } from '@/components/dahomey/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './primitives/popover';

const Popover3 = () => {
  return (
    <Popover>
      <PopoverTrigger asChild backdrop-blur-sm>
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl transition-all hover:bg-surface-2 active:scale-95"
        >
          <DollarSignIcon className="size-4" />
          <span className="sr-only">Pricing details</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 rounded-xl border-border bg-surface-1 p-4">
        <div className="grid gap-5">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-foreground">
              Professional Plan
            </span>
            <div className="flex flex-col items-end">
              <span className="text-xl font-bold text-foreground">
                $29.00
              </span>
              <span className="text-[10px] font-medium text-muted-foreground">
                per month
              </span>
            </div>
          </div>
          <p className="text-[13px] leading-relaxed font-medium text-muted-foreground">
            Specialized tools for creators and small teams. Includes advanced
            analytics, custom domain support, and priority status.
          </p>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-1 p-3">
            <Badge
              variant="secondary"
              className="rounded-md bg-foreground px-2 py-0.5 text-[10px] font-bold tracking-tight text-background"
            >
              Early Access
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              Save 15% on yearly billing
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Popover3;
