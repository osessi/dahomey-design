"use client";

import * as React from "react";
import { Button } from "@/components/dahomey/button";
import { downloadPdf, formatSignDate, type SignatureValue, type SignField } from "@/components/dahomey/sign/sign-core";
import { SignatureButton } from "@/components/dahomey/sign/signature-pad";
import { stampPdf } from "@/components/dahomey/sign/stamp-pdf";

const FIELDS: SignField[] = [
  { id: "date", kind: "date", page: 1, rect: { x: 0.158, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "awa" },
  { id: "sig", kind: "signature", page: 1, rect: { x: 0.1075, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "awa" },
];

export default function PdfStampDemo() {
  const [signature, setSignature] = React.useState<SignatureValue | null>(null);
  const [busy, setBusy] = React.useState(false);

  const download = async () => {
    if (!signature) return;
    setBusy(true);
    try {
      const original = new Uint8Array(await (await fetch("/signature/accord-de-prestation.pdf")).arrayBuffer());
      const signed = await stampPdf(original, FIELDS, { date: formatSignDate(new Date()), sig: signature }, {
        certificate: {
          title: "Accord de prestation",
          envelopeId: "ENV-2026-0412",
          completedAt: new Date().toISOString(),
          entries: [{ recipient: { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" }, signedAt: new Date().toISOString() }],
        },
        meta: { title: "Accord de prestation (signé)" },
      });
      downloadPdf(signed, "accord-de-prestation-signe.pdf");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid w-full max-w-[520px] gap-4 rounded-xl bg-surface-1 p-5">
      <ol className="grid gap-4 text-[13px]">
        <li className="grid gap-2">
          <span className="text-muted-foreground">1. Signez</span>
          <SignatureButton defaultName="Awa Dossou" value={signature} onChange={setSignature} />
        </li>
        <li className="grid gap-2">
          <span className="text-muted-foreground">2. Le PDF reçoit la signature, la date et une page de certificat, sans quitter le navigateur.</span>
          <Button onClick={download} disabled={!signature} loading={busy} className="justify-self-start" data-testid="stamp-download">
            Télécharger le PDF signé
          </Button>
        </li>
      </ol>
    </div>
  );
}
