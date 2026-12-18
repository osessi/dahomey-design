/**
 * Choix en étiquettes, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Label } from '@/components/dahomey/label';
import { RadioGroup, RadioGroupItem } from '@/components/dahomey/radio-group';

const RadioGroup7 = () => {
  return (
    <RadioGroup defaultValue="beginner" className="flex items-center gap-4">
      <div className="border-border bg-card flex items-center gap-2 rounded-sm border px-4 py-2">
        <RadioGroupItem value="beginner" id="beginner" />
        <Label htmlFor="beginner">Beginner</Label>
      </div>
      <div className="border-border bg-card flex items-center gap-2 rounded-sm border px-4 py-2">
        <RadioGroupItem value="Advanced" id="advanced" />
        <Label htmlFor="intermediate">Advanced</Label>
      </div>
    </RadioGroup>
  );
};

export default RadioGroup7;
