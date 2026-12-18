/**
 * Liste à sélection multiple, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { NativeSelect } from './primitives/native-select';

const Select34 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-xs space-y-2 text-foreground">
      <Label htmlFor={id} className="text-muted-foreground">
        Dietary Preferences
      </Label>
      <NativeSelect 
        id={id} 
        multiple 
        className="w-full [&_svg]:hidden [&_select]:h-32 [&_select]:rounded-xl [&_select]:border-border [&_select]:py-2 [&_select]:pr-2.5 [&_select]:shadow-xs transition-all [&_select]:focus-visible:ring-border/20"
      >
        <option value="vegetarian" className="py-1 px-1.5 focus:bg-surface-2">
          Vegetarian Options
        </option>
        <option value="vegan" className="py-1 px-1.5 focus:bg-surface-2">
          Strictly Vegan
        </option>
        <option value="gluten-free" className="py-1 px-1.5 focus:bg-surface-2">
          Gluten-Free Diet
        </option>
        <option value="halal" className="py-1 px-1.5 focus:bg-surface-2">
          Halal Certified
        </option>
        <option value="kosher" className="py-1 px-1.5 focus:bg-surface-2">
          Kosher Selection
        </option>
        <option value="dairy-free" className="py-1 px-1.5 focus:bg-surface-2">
          Dairy-Free Items
        </option>
      </NativeSelect>
      <p className="text-[11px] text-muted-foreground px-1">
        Hold Cmd/Ctrl to select multiple preferences.
      </p>
    </div>
  );
};

export default Select34;
