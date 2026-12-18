"use client";

/**
 * File result demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileResult } from "@/registry/dahomey/knowns/file-result/file-result";

export default function Demo() {
  return (
    <div className="grid w-[460px] gap-3">
      <FileResult name="Atlantique Fret, fiche d'appel.pdf" size={184_000} meta="2 pages" location="Documents" href="#" downloadHref="#" />
      <FileResult name="Résiliations par cohorte.xlsx" status="generating" progress={0.62} progressLabel="Écriture du fichier" />
      <FileResult name="Factures T4.csv" status="error" error="L'export a dépassé le délai." onRetry={() => {}} />
    </div>
  );
}
