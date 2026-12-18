"use client";

/**
 * Fiche d'admission médicale demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MedicalIntakeFormDocument } from "@/registry/dahomey/pdfcn/pdf/blocks/medical-intake-form/medical-intake-form";

const Demo = () => (
  <MedicalIntakeFormDocument
    accentColor="#0d9488"
    clinicAddress="Avenue Clozel, Cotonou"
    clinicName="Centre de santé Lagune"
    clinicPhone="+229 01 00 00 00 00"
  />
);

import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={1123} margin={0} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
