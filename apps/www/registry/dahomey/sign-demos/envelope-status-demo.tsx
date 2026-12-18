"use client";

import * as React from "react";
import { applyEvent, createEnvelope, type Envelope, type EnvelopeEvent } from "@/components/dahomey/sign/envelope-machine";
import { EnvelopeStatus } from "@/components/dahomey/sign/envelope-status";

const start = () =>
  createEnvelope({
    id: "ENV-2026-0412",
    title: "Accord de prestation",
    createdAt: "2026-12-03T08:40:00.000Z",
    sequential: true,
    recipients: [
      { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" },
      { id: "koffi", name: "Koffi Mensah", email: "koffi@studio-nord.example", role: "signer" },
      { id: "compta", name: "Comptabilité", email: "compta@atelier-lagune.example", role: "cc" },
    ],
  });

// A scripted day: each press plays the next event.
const SCRIPT: { label: string; event: EnvelopeEvent }[] = [
  { label: "Envoyer", event: { type: "SEND", at: "2026-12-03T09:02:00.000Z" } },
  { label: "Awa ouvre le document", event: { type: "VIEW", recipientId: "awa", at: "2026-12-03T09:31:00.000Z" } },
  { label: "Awa signe", event: { type: "SIGN", recipientId: "awa", at: "2026-12-03T09:36:00.000Z" } },
  { label: "Koffi ouvre le document", event: { type: "VIEW", recipientId: "koffi", at: "2026-12-03T11:12:00.000Z" } },
  { label: "Koffi signe", event: { type: "SIGN", recipientId: "koffi", at: "2026-12-03T11:15:00.000Z" } },
];

export default function EnvelopeStatusDemo() {
  const [env, setEnv] = React.useState<Envelope>(start);
  const [step, setStep] = React.useState(0);
  const next = SCRIPT[step];
  return (
    <div className="grid w-full max-w-[680px] gap-3">
      <EnvelopeStatus envelope={env} onRemind={() => {}} locale="fr-FR" />
      <div className="flex flex-wrap items-center gap-2">
        {next ? (
          <button
            type="button"
            data-testid="envelope-next"
            className="h-9 rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_12%)]"
            onClick={() => {
              setEnv((e) => applyEvent(e, next.event));
              setStep((s) => s + 1);
            }}
          >
            {next.label}
          </button>
        ) : null}
        <button
          type="button"
          className="h-9 rounded-md bg-surface-2 px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground"
          onClick={() => {
            setEnv(start());
            setStep(0);
          }}
        >
          Recommencer
        </button>
      </div>
    </div>
  );
}
