"use client";

/**
 * Liste de document demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfList } from "@/registry/dahomey/pdfcn/pdf/list/list";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <PdfList
    variant="bullet"
    items={[
      {
        description: "Aligner chaque composant sur la spécification.",
        text: "Cohérence du système de design",
      },
      {
        description: "Construire des composants pensés pour le PDF.",
        text: "Développement des composants",
      },
      {
        description: "Couvrir toutes les variantes et les cas limites.",
        text: "Écrire les tests unitaires",
      },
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
