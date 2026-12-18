"use client";

/**
 * Spill Textarea demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SpillTextarea } from "@/registry/dahomey/uibrik/spill-textarea/spill-textarea";

const defaultValue = "Shipping the new editor today. Drafts now save as you type and sync across";

export default function Preview() {
  return (
    <>
    <SpillTextarea
      limit={80}
      overflow="fall"
      gravity={1}
      warnAt={0.8}
      countFrom={20}
      color="var(--destructive)"
      warnColor="var(--primary)"
      radius={16}
      defaultValue={defaultValue}
      placeholder="What's happening?"
      label="Message"
      minRows={3}
      maxRows={8}
      onChange={(value, over) => {}}
    />
    </>
  );
}
