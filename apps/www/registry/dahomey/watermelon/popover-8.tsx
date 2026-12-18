/**
 * Popover de note, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MessageCircleIcon, SendIcon } from 'lucide-react';

import { Button } from '@/components/dahomey/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './primitives/popover';
import { Textarea } from '@/components/dahomey/textarea';
import { Label } from '@/components/dahomey/label';

const Popover8 = () => {
  return (
    <Popover>
      <PopoverTrigger asChild backdrop-blur-sm>
        <Button
          variant="outline"
          size="icon"
          className="rounded-xl transition-all hover:bg-surface-2 active:scale-95"
        >
          <MessageCircleIcon className="size-4" />
          <span className="sr-only">Feedback</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="shadow-3xl w-80 rounded-xl border-border bg-surface-1 p-6">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Label className="text-base font-bold text-foreground">
              Developer Notes
            </Label>
            <p className="text-[11px] leading-tight font-medium text-muted-foreground">
              Attach a technical note to this asset.
            </p>
          </div>

          <Textarea
            placeholder="Write your architectural notes here..."
            className="min-h-[120px] resize-none rounded-xl border-border bg-surface-1 p-4 text-xs font-medium transition-none focus-visible:border-border focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none"
          />

          <div className="grid w-full grid-cols-2 gap-3 pb-1">
            <Button
              variant="outline"
              size="sm"
              className="h-10 rounded-xl border-border text-xs font-bold text-muted-foreground"
            >
              Discard
            </Button>
            <Button
              size="sm"
              className="h-10 gap-2 rounded-xl border-none bg-brand-3 text-xs font-bold text-background shadow-brand-3/10 hover:bg-brand-3"
            >
              <SendIcon className="size-3.5" />
              Save Note
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Popover8;
