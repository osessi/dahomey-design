"use client";

/**
 * Pied de page demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PageFooter } from "@/registry/dahomey/pdfcn/pdf/page-footer/page-footer";
import { Text } from "@/registry/dahomey/pdfcn/pdf/text/text";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import {
  Document,
  Page,
  View,
} from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <View style={{ display: "flex", flexDirection: "column", minHeight: 220 }}>
    <Text
      style={{
        color: "#555555",
        fontSize: 10,
        lineHeight: 1.6,
        marginBottom: 6,
      }}
    >
      Facture n° 1042 · Atlantique Fret · mars 2026
    </Text>
    <Text
      style={{
        color: "#555555",
        fontSize: 10,
        lineHeight: 1.6,
        marginBottom: 6,
      }}
    >
      Le pied de page reste séparé du corps du document.
    </Text>
    <View style={{ flex: 1 }} />
    <PageFooter
      leftText="© 2026 Atlantique Fret"
      centerText="Confidentiel"
      rightText="Page 1 sur 1"
      variant="simple"
    />
  </View>
);

const Demo = () => (
  <Document>
    <Page size={{ height: 300, width: 595 }}>
      <PdfcnThemeProvider>
        <DemoBody />
      </PdfcnThemeProvider>
    </Page>
  </Document>
);


import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={400} margin={40} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
