"use client";

/**
 * Tableau PDF demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableRow,
} from "@/registry/dahomey/pdfcn/pdf/table/table";
import { PdfcnThemeProvider } from "@/registry/dahomey/pdfcn/pdf/theme-provider";
import { Document, Page } from "@/registry/dahomey/pdfcn/lib/pdf-primitives";

const DemoBody = () => (
  <Table variant="line" zebraStripe={false}>
    <TableHeader>
      <TableRow header>
        <TableCell>Article</TableCell>
        <TableCell align="center">Qté</TableCell>
        <TableCell align="right">Prix</TableCell>
        <TableCell align="right">Total</TableCell>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Design</TableCell>
        <TableCell align="center">1</TableCell>
        <TableCell align="right">150,00 €</TableCell>
        <TableCell align="right">150,00 €</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Développement</TableCell>
        <TableCell align="center">1</TableCell>
        <TableCell align="right">2 500,00 €</TableCell>
        <TableCell align="right">2 500,00 €</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Tests</TableCell>
        <TableCell align="center">1</TableCell>
        <TableCell align="right">800,00 €</TableCell>
        <TableCell align="right">800,00 €</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow footer>
        <TableCell>Total</TableCell>
        <TableCell> </TableCell>
        <TableCell> </TableCell>
        <TableCell align="right">3 450,00 €</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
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
