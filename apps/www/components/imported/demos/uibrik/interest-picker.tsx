"use client";

/**
 * Interest Picker demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Palette as IconPalette, Type as IconTypography } from "lucide-react";
import { InterestPicker } from "@/registry/dahomey/uibrik/interest-picker/interest-picker";

const options = [
  { value: "Design", label: "Design", icon: <IconPalette /> },
  { value: "Typography", label: "Typography", icon: <IconTypography /> },
  // …14 more
];

export default function Preview() {
  return (
    <>
    <InterestPicker
      options={options}
      title="What are you into?"
      min={3}
      max={8}
      placeholder="Pick a few to start"
      duration={0.45}
      defaultValue={["Design", "Motion"]}
      continueLabel="Continue"
      onContinue={(picked) => {}}
    />
    </>
  );
}
