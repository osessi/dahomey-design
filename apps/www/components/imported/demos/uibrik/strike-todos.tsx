"use client";

/**
 * Strike Todos demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StrikeTodos } from "@/registry/dahomey/uibrik/strike-todos/strike-todos";

const initialItems = [
  "Design the interface",
  "Build the components",
  "Polish the details",
  "Ship it to production",
];

export default function Preview() {
  return (
    <>
    <StrikeTodos
      placeholder="Add a to-do"
      strikeDuration={0.35}
      dim
      width={416}
      maxLength={32}
      initialItems={initialItems}
      onAdd={(label) => {}}
      onToggle={(label, done) => {}}
    />
    </>
  );
}
