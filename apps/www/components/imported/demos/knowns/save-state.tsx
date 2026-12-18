"use client";

/**
 * Save state demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SaveState } from "@/registry/dahomey/knowns/save-state/save-state";

const now = Date.now();

export default function Demo() {
  return (
    <div className="grid w-[420px] gap-3 rounded-xl bg-card p-5">
      <SaveState state="saving" />
      <SaveState state="saved" lastSavedAt={now - 40_000} now={now} />
      <SaveState state="offline" queued={3} />
      <SaveState state="failed" error="Le serveur n'a pas répondu." onRetry={() => {}} />
      <SaveState state="conflict" conflictBy="Aïcha" onReview={() => {}} variant="pill" />
    </div>
  );
}
