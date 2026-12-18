"use client";

/**
 * Smart Paste demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SmartPaste } from "@/registry/dahomey/uibrik/smart-paste/smart-paste";

const defaultValue = [
  "https://atlantique.example/fret/suivi",
  "lagune.example/nouveautes",
];

export default function Preview() {
  return (
    <>
    <SmartPaste
      placeholder="Paste a link"
      max={6}
      duration={0.4}
      openOnClick
      disabled={false}
      defaultValue={defaultValue}
      label="Links"
    />
    </>
  );
}
