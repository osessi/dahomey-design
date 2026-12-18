"use client";

/**
 * Note en étoiles demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RatingInput } from "@/registry/dahomey/vipui/ui/rating-input";

function RatingInputDemo() {
  return (
    <RatingInput
      label="Rate this item"
      name="rating"
      defaultValue={3}
      className="w-full max-w-sm"
    />
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Note en étoiles</h2>
      <RatingInputDemo />
    </>
  );
}
