"use client";

/**
 * File Card demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileCard } from "@/registry/dahomey/uibrik/file-card/file-card";

const versions = [
  { author: "Maya", time: "Mon" },
  { author: "Ava", time: "2h ago" },
];

export default function Preview() {
  return (
    <>
    <FileCard
      name="Q4 planning.pdf"
      meta="PDF · 2.4 MB"
      curl={46}
      versions={versions}
      onOpen={() => {}}
    />
    </>
  );
}
