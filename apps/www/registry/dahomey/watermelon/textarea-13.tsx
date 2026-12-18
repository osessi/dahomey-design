/**
 * Zone de texte en lecture seule, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { Textarea } from '@/components/dahomey/textarea';

const Textarea13 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-sm space-y-2">
      <Label htmlFor={id}>Generated output</Label>
      <Textarea
        id={id}
        className="read-only:bg-muted focus-visible:ring-primary/20 focus-visible:border-primary/50 rounded-sm shadow-[inset_0_-1px_0_0px_rgba(0,0,0,0.04),inset_0_1px_0_0px_rgba(255,255,255,0.5)] focus-visible:ring-2 dark:shadow-[inset_0_-1px_0_1px_rgba(0,0,0,0.04),inset_0_1px_0px_0px_rgba(255,255,255,0.2)]"
        defaultValue="This content is generated and cannot be edited."
        placeholder="Output will appear here..."
        readOnly
      />
    </div>
  );
};

export default Textarea13;
