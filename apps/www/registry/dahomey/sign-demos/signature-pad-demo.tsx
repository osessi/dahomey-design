"use client";

import * as React from "react";
import { SignatureButton, SignaturePad, SignatureImage } from "@/components/dahomey/sign/signature-pad";
import type { SignatureValue } from "@/components/dahomey/sign/sign-core";
import { downloadPdf } from "@/components/dahomey/sign/sign-core";

export default function SignaturePadDemo() {
  const [adopted, setAdopted] = React.useState<SignatureValue | null>(null);
  return (
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
      <div className="rounded-xl bg-surface-1 p-4">
        <SignaturePad defaultName="Awa Dossou" onAdopt={setAdopted} />
      </div>
      <div className="grid content-start gap-3">
        <p className="text-[13px] text-muted-foreground">Ou depuis un bouton, qui se déploie en fenêtre :</p>
        <SignatureButton defaultName="Awa Dossou" />
        {adopted && (
          <div className="grid gap-2 rounded-xl bg-surface-1 p-3" data-testid="signature-adopted">
            <span className="text-[12px] text-muted-foreground">Signature adoptée</span>
            <span className="flex h-20 items-center justify-center overflow-hidden rounded-lg bg-[#fbfaf6] p-2">
              <SignatureImage value={adopted} />
            </span>
            <div className="flex gap-1">
              <button type="button" className="h-8 rounded-md bg-surface-2 px-2.5 text-[12px] font-medium hover:bg-surface-3" onClick={() => downloadPdf(new Blob([adopted.svg], { type: "image/svg+xml" }), "signature.svg")}>
                SVG
              </button>
              <button type="button" className="h-8 rounded-md bg-surface-2 px-2.5 text-[12px] font-medium hover:bg-surface-3" onClick={() => fetch(adopted.png).then((r) => r.blob()).then((b) => downloadPdf(b, "signature.png"))}>
                PNG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
