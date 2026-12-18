"use client";

import { HoldButton } from "@/components/ui/knowns/hold-button/hold-button";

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
