/**
 * Zone de texte sans cadre, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { Textarea } from '@/components/dahomey/textarea';

const TextArea21 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor={id}>Project Notes</Label>
      <Textarea
        id={id}
        className="bg-muted focus-visible:ring-primary/20 focus-visible:border-primary/50 rounded-sm border-transparent focus-visible:ring-2"
        placeholder="Write a quick note about your project..."
      />
    </div>
  );
};

export default TextArea21;
