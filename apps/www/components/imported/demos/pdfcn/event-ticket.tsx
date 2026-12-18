"use client";

/**
 * Billet d'évènement demo, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EventTicketDocument } from "@/registry/dahomey/pdfcn/pdf/blocks/event-ticket/event-ticket";

const Demo = () => <EventTicketDocument />;

import { PdfSheet, type PdfSheetProps } from "./pdf-sheet";

export default function Preview(props: Pick<PdfSheetProps, "full">) {
  return (
    <PdfSheet width={672} height={336} margin={0} fit={false} {...props}>
      <Demo />
    </PdfSheet>
  );
}
