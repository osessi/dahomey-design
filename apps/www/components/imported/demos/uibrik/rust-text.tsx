"use client";

/**
 * Rust Text demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RustText } from "@/registry/dahomey/uibrik/rust-text/rust-text";

export default function Preview() {
  return (
    <>
    <RustText
      text="Rust takes its time"
      duration={14}
      start={0.15}
      brush={30}
      flakes
    />
    </>
  );
}
