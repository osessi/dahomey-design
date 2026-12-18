/**
 * Zone de texte en erreur, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { Textarea } from '@/components/dahomey/textarea';

const Textarea8 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-sm space-y-2">
      <Label htmlFor={id}>Reason for request</Label>
      <Textarea
        id={id}
        aria-invalid
        placeholder="Explain your request..."
        className="border-destructive focus-visible:border-destructive"
      />
      <p className="text-destructive text-xs">This field can’t be empty.</p>
    </div>
  );
};

export default Textarea8;
