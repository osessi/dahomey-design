"use client";

/**
 * Formulaire imprimable demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfForm } from "@/registry/dahomey/pdfcn/pdf/form/form";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <PdfForm
    title="Candidature"
    subtitle="Remplissez chaque champ lisiblement, en capitales."
    variant="underline"
    groups={[
      {
        fields: [
          { hint: "Prénom et nom", label: "Nom complet" },
          { hint: "JJ / MM / AAAA", label: "Date de naissance" },
          { label: "Adresse e-mail" },
          { hint: "+229 01 97 00 00", label: "Téléphone" },
        ],
        title: "Informations personnelles",
      },
      {
        fields: [
          { label: "Adresse", width: "100%" },
          { label: "Ville" },
          { label: "Département" },
          { label: "Code postal" },
        ],
        layout: "two-column",
        title: "Adresse",
      },
      {
        fields: [{ height: 60, label: "Lettre de motivation" }],
        title: "Informations complémentaires",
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
