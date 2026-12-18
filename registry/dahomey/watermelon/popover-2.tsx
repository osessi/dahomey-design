/**
 * Popover de dimensions, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PencilRulerIcon } from 'lucide-react';

import { Button } from '@/components/dahomey/button';
import { Input } from '@/components/dahomey/input';
import { Label } from '@/components/dahomey/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './primitives/popover';

const Popover2 = () => {
  return (
    <Popover>
      <PopoverTrigger asChild backdrop-blur-sm>
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl transition-all hover:bg-surface-2 active:scale-95"
        >
          <PencilRulerIcon className="size-4" />
          <span className="sr-only">Dimensions</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 rounded-xl border-border bg-surface-1">
        <div className="grid gap-6 p-1">
          <div className="space-y-1.5">
            <h4 className="leading-none font-bold text-foreground">
              Workspace Bounds
            </h4>
            <p className="text-xs font-medium text-muted-foreground">
              Control the structural limits of this container.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label
                htmlFor="width"
                className="text-sm font-medium text-muted-foreground"
              >
                Horizon
              </Label>
              <Input
                id="width"
                defaultValue="100%"
                className="col-span-2 h-8 rounded-lg border-border bg-surface-1 font-medium"
                title="Width"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label
                htmlFor="maxWidth"
                className="text-sm font-medium text-muted-foreground"
              >
                Max Horiz.
              </Label>
              <Input
                id="maxWidth"
                defaultValue="300px"
                className="col-span-2 h-8 rounded-lg border-border bg-surface-1 font-medium"
                title="Max width"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label
                htmlFor="height"
                className="text-sm font-medium text-muted-foreground"
              >
                Vertical
              </Label>
              <Input
                id="height"
                defaultValue="25px"
                className="col-span-2 h-8 rounded-lg border-border bg-surface-1 font-medium"
                title="Height"
              />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label
                htmlFor="maxHeight"
                className="text-sm font-medium text-muted-foreground"
              >
                Max Vert.
              </Label>
              <Input
                id="maxHeight"
                defaultValue="none"
                className="col-span-2 h-8 rounded-lg border-border bg-surface-1 font-medium"
                title="Max height"
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Popover2;
