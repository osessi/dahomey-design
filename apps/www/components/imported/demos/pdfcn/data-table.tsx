"use client";

/**
 * Tableau de données PDF demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DataTable } from "@/registry/dahomey/pdfcn/pdf/data-table/data-table";
import { Heading } from "@/registry/dahomey/pdfcn/pdf/heading/heading";
import { Section } from "@/registry/dahomey/pdfcn/pdf/section/section";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <Section spacing="none">
    <Heading level={3}>Annuaire de l'équipe</Heading>
    <DataTable
      size="compact"
      variant="striped"
      columns={[
        { align: "center", header: "ID", key: "id" },
        { header: "Nom", key: "name" },
        { header: "Service", key: "dept" },
        { align: "center", header: "Statut", key: "status" },
      ]}
      data={[
        { dept: "Technique", id: 1, name: "Aïcha Bello", status: "Actif" },
        { dept: "Marketing", id: 2, name: "Koffi Mensah", status: "Actif" },
        { dept: "Design", id: 3, name: "Nadia Houngbo", status: "Inactif" },
        { dept: "Technique", id: 4, name: "Romaric Dossou", status: "Actif" },
        { dept: "Ventes", id: 5, name: "Fifamè Adjovi", status: "Actif" },
        { dept: "Assistance", id: 6, name: "Ibrahim Soulé", status: "Actif" },
        { dept: "Produit", id: 7, name: "Mariam Traoré", status: "Actif" },
        { dept: "Marketing", id: 8, name: "Sèna Agossou", status: "Inactif" },
      ]}
    />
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
