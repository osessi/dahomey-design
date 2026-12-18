"use client";

/**
 * Étiquette d'expédition demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShippingLabelDocument } from "@/registry/dahomey/pdfcn/pdf/blocks/shipping-label/shipping-label";

const Demo = () => <ShippingLabelDocument />;

import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={384} height={576} margin={0} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
