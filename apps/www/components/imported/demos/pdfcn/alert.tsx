"use client";

/**
 * Alertes de document demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfAlert } from "@/registry/dahomey/pdfcn/pdf/alert/alert";
import { Heading } from "@/registry/dahomey/pdfcn/pdf/heading/heading";
import { Section } from "@/registry/dahomey/pdfcn/pdf/section/section";
import { Text } from "@/registry/dahomey/pdfcn/pdf/text/text";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <Section spacing="none">
    <Heading level={1}>Alertes du document</Heading>
    <Text>
      Encadrés d'alerte du document, du simple message à l'erreur bloquante.
    </Text>
    <Section>
      <PdfAlert variant="info" title="Information">
        Ce document contient des informations importantes sur votre compte.
      </PdfAlert>
      <PdfAlert variant="success" title="Succès">
        Votre paiement a bien été enregistré.
      </PdfAlert>
      <PdfAlert variant="warning" title="Attention">
        Relisez les conditions générales avant de continuer.
      </PdfAlert>
      <PdfAlert variant="error" title="Erreur">
        Champs obligatoires manquants : complétez toutes les sections.
      </PdfAlert>
    </Section>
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
