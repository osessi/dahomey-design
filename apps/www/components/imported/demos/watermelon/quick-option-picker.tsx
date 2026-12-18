"use client";

/**
 * Quick Option Picker (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Lock as TbLockFilled } from "lucide-react";
import { OptionPicker } from "@/registry/dahomey/watermelon/quick-option-picker";
import { Globe } from 'lucide-react';

const options = [
  { id: 'private', label: 'Private', icon: TbLockFilled },
  { id: 'public', label: 'Public', icon: Globe },
];

export default function OptionPickerDemo() {
  return (
    <div className="flex items-center justify-center">
      <OptionPicker options={options} />
    </div>
  );
}
