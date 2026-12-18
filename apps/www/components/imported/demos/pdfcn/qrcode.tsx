"use client";

/**
 * Code QR demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Heading } from "@/registry/dahomey/pdfcn/pdf/heading/heading";
import { PdfQRCode } from "@/registry/dahomey/pdfcn/pdf/qrcode/qrcode";
import { Section } from "@/registry/dahomey/pdfcn/pdf/section/section";
import { Stack } from "@/registry/dahomey/pdfcn/pdf/stack/stack";
import { Text } from "@/registry/dahomey/pdfcn/pdf/text/text";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <Section spacing="none">
    <Heading level={1}>Facture n° 12345</Heading>
    <Text>Montant dû : 500,00 €</Text>
    <Section>
      <Stack direction="horizontal" gap="lg" align="start">
        <PdfQRCode
          value="https://atelier-lagune.example/payer/12345"
          size={100}
          caption="Scanner pour payer"
        />
        <PdfQRCode
          value="https://atelier-lagune.example/verifier/12345"
          size={80}
          caption="Vérifier le document"
        />
      </Stack>
    </Section>
    <Text variant="sm" color="mutedForeground">
      Les codes QR sont tracés en vectoriel, nets dans le PDF généré.
    </Text>
  </Section>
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
