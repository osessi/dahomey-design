'use client';

/**
 * Interrupteur jour / nuit, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from 'react';

import { Sun as HiSun, Moon as HiMoon } from "lucide-react";

import { Switch } from '@/components/dahomey/switch';

const Switch16 = () => {
  const [checked, setChecked] = useState(true);

  const toggleSwitch = () => setChecked((prev) => !prev);

  return (
    <div
      className="group inline-flex items-center gap-2"
      data-state={checked ? 'checked' : 'unchecked'}
    >
      <span
        id="theme-light"
        className="group-data-[state=checked]:text-muted-foreground/70 cursor-pointer text-left text-sm font-medium"
        aria-controls="theme-toggle"
        onClick={() => setChecked(false)}
      >
        <HiSun className="size-5" />
      </span>

      <Switch
        id="theme-toggle"
        checked={checked}
        onCheckedChange={toggleSwitch}
        aria-labelledby="theme-dark theme-light"
        aria-label="Toggle between dark and light mode"
      />

      <span
        id="theme-dark"
        className="group-data-[state=unchecked]:text-muted-foreground/70 cursor-pointer text-right text-sm font-medium"
        aria-controls="theme-toggle"
        onClick={() => setChecked(true)}
      >
        <HiMoon className="size-5" />
      </span>
    </div>
  );
};

export default Switch16;
