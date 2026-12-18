"use client";

import { DocumentVerify, type VerifyResult } from "@/components/dahomey/sign/document-verify";

// A stand-in for your API: two known codes, everything else is unknown.
const REGISTRY: Record<string, VerifyResult> = {
  "ATT-2026-0412": {
    status: "valid",
    kind: "Attestation de formation",
    reference: "ATT-2026-0412",
    issuedAt: "3 décembre 2026",
    fields: [
      { group: "who", label: "Nom", value: "Awa Dossou", major: true },
      { group: "who", label: "Organisation", value: "Atelier Lagune SARL" },
      { group: "what", label: "Formation", value: "Signature électronique et dématérialisation", major: true },
      { group: "what", label: "Durée", value: "14 h", mono: true },
      { group: "what", label: "Dates", value: "02/12/2026 – 03/12/2026", mono: true },
    ],
  },
  "ATT-2026-0398": { status: "revoked", kind: "Attestation de formation", reference: "ATT-2026-0398", issuedAt: "18 novembre 2026", fields: [{ label: "Bénéficiaire", value: "Koffi Mensah", major: true }] },
};

export default function DocumentVerifyDemo() {
  return (
    <div className="grid w-full max-w-[560px] gap-2">
      <DocumentVerify issuer="Registre des attestations" verify={async (code) => (await new Promise((r) => setTimeout(r, 450)), REGISTRY[code] ?? { status: "unknown" })} />
      <p className="px-1 text-[12px] text-muted-foreground">
        Essayez <code className="font-mono text-foreground">ATT-2026-0412</code> (valide), <code className="font-mono text-foreground">ATT-2026-0398</code> (annulé) ou un autre code.
      </p>
    </div>
  );
}
