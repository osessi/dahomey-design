/**
 * Choix de thème, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Label } from '@/components/dahomey/label';
import { RadioGroup, RadioGroupItem } from '@/components/dahomey/radio-group';
import { Sun as FaSun, Moon as FaMoon, Monitor as FaDesktop } from "lucide-react";

const RadioGroup3 = () => {
  return (
    <RadioGroup defaultValue="light" className="space-y-2">
      <div className="flex items-center gap-2">
        <RadioGroupItem
          value="light"
          id="theme-light"
          className="text-primary-foreground data-[state=checked]:bg-primary! data-[state=checked]:border-primary data-[state=checked]:[&_svg]:fill-primary-foreground"
        />
        <Label htmlFor="theme-light" className="flex items-center gap-2">
          <FaSun size="1em" className="text-foreground" />
          Light Theme
        </Label>
      </div>

      <div className="flex items-center gap-2">
        <RadioGroupItem
          value="dark"
          id="theme-dark"
          className="text-primary-foreground data-[state=checked]:bg-primary! data-[state=checked]:border-primary data-[state=checked]:[&_svg]:fill-primary-foreground"
        />
        <Label htmlFor="theme-dark" className="flex items-center gap-2">
          <FaMoon size="1em" className="text-foreground" />
          Dark Theme
        </Label>
      </div>

      <div className="flex items-center gap-2">
        <RadioGroupItem
          value="system"
          id="theme-system"
          className="text-primary-foreground data-[state=checked]:bg-primary! data-[state=checked]:border-primary data-[state=checked]:[&_svg]:fill-primary-foreground"
        />
        <Label htmlFor="theme-system" className="flex items-center gap-2">
          <FaDesktop size="1em" className="text-foreground" />
          System Default
        </Label>
      </div>
    </RadioGroup>
  );
};

export default RadioGroup3;
