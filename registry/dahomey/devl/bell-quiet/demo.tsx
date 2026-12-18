/**
 * Bell Quiet, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BellQuiet } from "./bell-quiet";

export default function BellQuietDemo() {
  return (
    <BellQuiet
      description="No new notifications. We'll ring when something needs you."
      hue="primary"
      title="You're all caught up"
    />
  );
}
