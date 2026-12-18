/**
 * Liste à libellé incrusté, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useId } from 'react';

import { NativeSelect } from './primitives/native-select';

const Select8 = () => {
  const id = useId();

  return (
    <div className="group relative w-full max-w-xs transition-all">
      <label
        htmlFor={id}
        className="absolute -top-2 left-3 z-10 bg-surface-1 px-1.5 text-[11px] font-semibold text-muted-foreground transition-colors group-focus-within:text-foreground"
      >
        Execution Priority
      </label>
      <NativeSelect 
        id={id} 
        className="w-full rounded-xl border-border transition-all focus:ring-2 focus:ring-border/20 dark:[&_select]:[color-scheme:dark]"
      >
        <option value="low" className=" ">Low (Background Task)</option>
        <option value="med" className=" ">Medium (Standard Request)</option>
        <option value="high" className=" ">High (Real-time Critical)</option>
        <option value="ultra" className=" ">Ultra (System Interrupt)</option>
      </NativeSelect>
    </div>
  );
};

export default Select8;
