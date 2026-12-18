"use client";

/**
 * Hold button demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoldButton } from "@/registry/dahomey/knowns/hold-button/hold-button";

export default function Demo() {
  return (
    <div className="grid justify-items-center gap-3">
      <HoldButton onComplete={() => {}} doneLabel="240,00 € remboursés" busyLabel="Remboursement…">
        Maintenir pour rembourser 240,00 €
      </HoldButton>
      <HoldButton tone="primary" size="sm" duration={900} onComplete={() => {}} doneLabel="Déployé en production">
        Maintenir pour déployer la v2.14
      </HoldButton>
    </div>
  );
}
