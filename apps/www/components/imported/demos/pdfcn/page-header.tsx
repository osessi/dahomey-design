"use client";

/**
 * En-tête de page demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PageHeader } from "@/registry/dahomey/pdfcn/pdf/page-header/page-header";
import { Text } from "@/registry/dahomey/pdfcn/pdf/text/text";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import {
  Document,
  Page,
  View,
} from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <View>
    <PageHeader
      title="Facture n° 1042"
      subtitle="Atlantique Fret"
      rightText="mars 2026"
      rightSubText="Échéance : 31/03/2026"
      variant="simple"
    />
    <Text
      style={{
        color: "#555555",
        fontSize: 10,
        lineHeight: 1.6,
        marginBottom: 6,
      }}
    >
      Préparé pour Banque du Golfe
    </Text>
    <Text
      style={{
        color: "#555555",
        fontSize: 10,
        lineHeight: 1.6,
        marginBottom: 6,
      }}
    >
      Ce document montre la variante simple de l'en-tête.
    </Text>
  </View>
);

const Demo = () => (
  <Document>
    <Page size={{ height: 240, width: 595 }}>
      <PdfcnThemeProvider>
        <DemoBody />
      </PdfcnThemeProvider>
    </Page>
  </Document>
);


import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={320} margin={40} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
