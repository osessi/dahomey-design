"use client";

/**
 * Copier une référence demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CopyButton } from "@/registry/dahomey/vipui/ui/copy-button";

function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">Reference ID</p>
        <code className="break-all font-mono text-sm text-foreground">
          REF-2026-0472
        </code>
      </div>
      <CopyButton value="REF-2026-0472" aria-label="Copy reference ID" />
    </div>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Copier une référence</h2>
      <CopyButtonDemo />
    </>
  );
}
