"use client";

/**
 * Sync Button demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SyncButton } from "@/registry/dahomey/uibrik/sync-button/sync-button";

export default function Preview() {
  return (
    <>
    <SyncButton
      duration={1.6}
      label="Sync now"
      syncingLabel="Syncing"
      syncedLabel="Synced"
      successColor="var(--brand-3)"
      errorColor="var(--destructive)"
      size="md"
      errorLabel="Couldn't sync"
      onSync={() => {}}
    />
    </>
  );
}
