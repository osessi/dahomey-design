/**
 * Sync Pair, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SyncPair } from "./sync-pair";

export default function SyncPairDemo() {
  return (
    <SyncPair
      description="Edits hop between your devices in seconds. If two land at once, we keep both."
      hue="sky"
      laptopLabel="Laptop"
      phoneLabel="Phone"
      title="Always in sync"
    />
  );
}
