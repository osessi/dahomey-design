"use client";

/**
 * Paires clé-valeur demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeyValue } from "@/registry/dahomey/pdfcn/pdf/key-value/key-value";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <KeyValue
    direction="horizontal"
    divided
    items={[
      { key: "Facture n°", value: "FAC-2026-0042" },
      { key: "Date d'émission", value: "15 février 2026" },
      { key: "Échéance", value: "17 mars 2026" },
      { key: "Statut", value: "Impayée", valueColor: "destructive" },
      { key: "Total", value: "4 200,00 €", valueColor: "primary" },
    ]}
  />
);

const Demo = () => (
  <Document>
    <Page size="A4">
      <PdfcnThemeProvider>
        <DemoBody />
      </PdfcnThemeProvider>
    </Page>
  </Document>
);


import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={1123} margin={53} fit={true} {...props}>
      <Demo />
    </PdfSheet>
  );
}
