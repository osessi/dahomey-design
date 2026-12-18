"use client";

/**
 * Graphique PDF demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfGraph } from "@/registry/dahomey/pdfcn/pdf/graph/graph";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <PdfGraph
    variant="bar"
    title="Chiffre d'affaires mensuel"
    subtitle="Exercice 2025"
    data={[
      { label: "janv.", value: 42_000 },
      { label: "févr.", value: 38_000 },
      { label: "mars", value: 55_000 },
      { label: "avr.", value: 61_000 },
      { label: "mai", value: 49_000 },
      { label: "juin", value: 72_000 },
    ]}
    showValues
    width={480}
    height={260}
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
