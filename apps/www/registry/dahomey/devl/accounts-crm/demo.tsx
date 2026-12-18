/**
 * Pipeline Today, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PipelineToday } from "./accounts-crm";

export default function AccountsCrmDemo() {
  return (
    <PipelineToday
      currentUserId="maren"
      dateLabel="Tuesday, 27 October"
      forecastLabel="Q4 weighted forecast"
      target={480000}
      workspace="Kestrel"
    />
  );
}
