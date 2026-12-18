"use client";

/**
 * Rapport financier trimestriel demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FinancialReportDocument } from "@/registry/dahomey/pdfcn/pdf/blocks/report-financial/report-financial";

const Demo = () => <FinancialReportDocument />;

import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={1123} margin={0} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
