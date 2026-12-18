/**
 * Liste en erreur, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { Label } from '@/components/dahomey/label';
import { NativeSelect } from './primitives/native-select';

const Select5 = () => {
  const id = useId();

  return (
    <div className="w-full max-w-xs space-y-2">
      <Label htmlFor={id} className="text-muted-foreground">
        Primary Gateway Version
      </Label>
      <NativeSelect 
        id={id} 
        aria-invalid="true"
        className="w-full rounded-xl border-destructive/50 focus:ring-2 focus:ring-destructive/20 dark:[&_select]:[color-scheme:dark]"
      >
        <option value="v1" className=" ">Legacy Gateway (v1.0)</option>
        <option value="v2" className=" ">Standard API (v2.4)</option>
        <option value="v3" className=" ">Modern Edge (v3.1-beta)</option>
        <option value="v4" className=" ">Serverless v4 (Experimental)</option>
      </NativeSelect>
      <p className="text-[11px] text-destructive px-1" role="alert" aria-live="polite">
        The selected version is currently undergoing maintenance.
      </p>
    </div>
  );
};

export default Select5;
