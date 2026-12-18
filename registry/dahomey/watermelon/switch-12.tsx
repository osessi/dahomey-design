/**
 * Liste de préférences, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

  
import { Label } from '@/components/dahomey/label';
import { Switch } from '@/components/dahomey/switch';

import { Shield as FaShieldAlt, Bell as FaBell, Moon as FaMoon } from "lucide-react";

const settings = [
  { label: 'Privacy Mode', icon: FaShieldAlt },
  { label: 'Notifications', icon: FaBell },
  { label: 'Dark Theme', icon: FaMoon },
];

const Switch12 = () => {
  return (
    <fieldset className="w-full max-w-96 space-y-4">
      <legend className="text-foreground text-sm leading-none font-medium">
        Manage your preferences:
      </legend>
      <ul className="flex w-full flex-col divide-y rounded-md border">
        {settings.map(({ label, icon: Icon }) => (
          <li key={label}>
            <Label
              htmlFor={label}
              className="flex items-center justify-between gap-2 px-5 py-3"
            >
              <span className="flex items-center gap-2">
                <Icon className="size-4" />
                {label}
              </span>
              <Switch id={label} />
            </Label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
};

export default Switch12;
