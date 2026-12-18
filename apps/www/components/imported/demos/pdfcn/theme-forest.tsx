"use client";

/**
 * Thème Forêt demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InvoiceClassicDocument } from "@/registry/dahomey/pdfcn/pdf/blocks/invoice-classic/invoice-classic";
import { forestTheme } from "@/registry/dahomey/pdfcn/lib/pdf-themes/forest";

import { withFallbacks } from "./pdf-sheet";

const Demo = () => <InvoiceClassicDocument theme={withFallbacks(forestTheme)} />;
import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={793} height={1123} margin={0} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
