"use client";

import * as React from "react";
import { PdfFieldEditor } from "@/components/dahomey/sign/pdf-field-editor";
import type { Recipient, SignField } from "@/components/dahomey/sign/sign-core";

const RECIPIENTS: Recipient[] = [
  { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" },
  { id: "koffi", name: "Koffi Mensah", email: "koffi@studio-nord.example", role: "signer" },
];

const FIELDS: SignField[] = [
  { id: "f1", kind: "signature", page: 1, rect: { x: 0.1075, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "awa" },
  { id: "f2", kind: "date", page: 1, rect: { x: 0.158, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "awa" },
  { id: "f3", kind: "signature", page: 1, rect: { x: 0.5275, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "koffi" },
];

export default function PdfFieldEditorDemo() {
  const [fields, setFields] = React.useState(FIELDS);
  return <PdfFieldEditor src="/signature/accord-de-prestation.pdf" name="accord-de-prestation.pdf" recipients={RECIPIENTS} fields={fields} onFieldsChange={setFields} className="w-full" viewportClassName="h-[560px]" />;
}
