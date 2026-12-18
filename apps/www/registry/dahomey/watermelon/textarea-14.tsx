/**
 * Zone de texte extensible, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { Textarea } from '@/components/dahomey/textarea';

const Textarea14 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-sm space-y-2">
      <Label htmlFor={id}>Live input</Label>
      <Textarea
        id={id}
        placeholder="Start typing and it will expand..."
        className="focus-visible:ring-primary/20 focus-visible:border-primary/50 field-sizing-content max-h-30 min-h-0 resize-none rounded-sm py-1.75"
      />
    </div>
  );
};

export default Textarea14;
