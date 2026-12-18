/**
 * Zone de réponse, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Button } from '@/components/dahomey/button';
import { Label } from '@/components/dahomey/label';
import { Textarea } from '@/components/dahomey/textarea';

const Textarea17 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-sm space-y-2">
      <Label htmlFor={id}>Leave a reply</Label>
      <Textarea
        id={id}
        placeholder="Write your reply..."
        className="focus-visible:ring-primary/20 focus-visible:border-primary/50 rounded-sm"
      />
      <Button
        size="sm"
        className="relative overflow-hidden rounded-sm shadow-[inset_0_1px_0px_0_rgba(255,255,255,0.3),inset_0_-1px_0px_0_rgba(0,0,0,0.3),0_1px_3px_0px_rgba(0,0,0,0.25)] text-shadow-2xs"
      >
        Post Reply
      </Button>
    </div>
  );
};

export default Textarea17;
