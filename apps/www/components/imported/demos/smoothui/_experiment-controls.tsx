"use client";

/**
 * SmoothUI demo kit, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { DemoOptionButton, DemoOptionsPanel } from "./_demo-options";

export function ExperimentControls({
  onReset,
  onSoundChange,
  sound,
}: {
  onReset: () => void;
  onSoundChange: (sound: boolean) => void;
  sound: boolean;
}) {
  const Icon = sound ? Volume2 : VolumeX;
  return (
    <DemoOptionsPanel>
      <DemoOptionButton
        aria-label="Sound"
        aria-pressed={sound}
        className="justify-between"
        onClick={() => onSoundChange(!sound)}
      >
        <span>Sound</span>
        <Icon aria-hidden="true" size={16} />
      </DemoOptionButton>
      <DemoOptionButton onClick={onReset}>
        <RotateCcw aria-hidden="true" size={14} />
        Reset
      </DemoOptionButton>
    </DemoOptionsPanel>
  );
}
