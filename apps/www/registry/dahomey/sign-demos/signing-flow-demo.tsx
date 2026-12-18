"use client";

import * as React from "react";
import type { FieldValue, Recipient, SignField } from "@/components/dahomey/sign/sign-core";
import { SignRosette } from "@/components/dahomey/sign/sign-icons";
import { SigningFlow } from "@/components/dahomey/sign/signing-flow";

const RECIPIENTS: Recipient[] = [
  { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" },
  { id: "koffi", name: "Koffi Mensah", email: "koffi@studio-nord.example", role: "signer" },
];

const FIELDS: SignField[] = [
  { id: "p1", kind: "initials", page: 0, rect: { x: 0.6405, y: 0.874, width: 0.114, height: 0.043 }, recipientId: "awa" },
  { id: "p2", kind: "initials", page: 0, rect: { x: 0.778, y: 0.874, width: 0.114, height: 0.043 }, recipientId: "koffi" },
  { id: "d1", kind: "date", page: 1, rect: { x: 0.158, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "awa" },
  { id: "s1", kind: "signature", page: 1, rect: { x: 0.1075, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "awa" },
  { id: "d2", kind: "date", page: 1, rect: { x: 0.578, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "koffi" },
  { id: "s2", kind: "signature", page: 1, rect: { x: 0.5275, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "koffi" },
];

export default function SigningFlowDemo() {
  const [values, setValues] = React.useState<Record<string, FieldValue | undefined>>({});
  const [done, setDone] = React.useState(false);
  if (done)
    return (
      <div className="grid w-full place-items-center gap-3 rounded-xl bg-surface-1 py-16 text-center">
        <SignRosette size={44} animate label="Signé" />
        <p className="text-[15px] font-semibold">Document signé</p>
        <button type="button" className="h-8 rounded-md bg-surface-2 px-3 text-[13px] font-medium hover:bg-surface-3" onClick={() => (setValues({}), setDone(false))}>
          Recommencer
        </button>
      </div>
    );
  return (
    <SigningFlow
      className="w-full"
      viewportClassName="h-[560px]"
      src="/signature/accord-de-prestation.pdf"
      name="accord-de-prestation.pdf"
      fields={FIELDS}
      recipients={RECIPIENTS}
      recipientId="awa"
      values={values}
      onValuesChange={setValues}
      onComplete={() => setDone(true)}
    />
  );
}
