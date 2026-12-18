/*
 * The invoice as a real PDF file, made in the browser. The PDF engine (@react-pdf/renderer,
 * MIT) and the document are loaded only when the file is asked for, so the page stays light.
 * The button says what it is doing, names the file from the invoice number (letters, digits
 * and dashes only) and announces when the file is ready.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { safeFileName, type Invoice } from "@/components/dahomey/work/work-core";
import { Icon, LiveRegion, Rosette, SECONDARY } from "@/components/dahomey/work/work-ui";
import type { InvoicePdfOptions } from "@/components/dahomey/work/invoice-pdf-document";

export type { InvoicePdfOptions } from "@/components/dahomey/work/invoice-pdf-document";

/** Renders the invoice to a PDF blob. */
export async function renderInvoicePdf(invoice: Invoice, options: InvoicePdfOptions = {}): Promise<Blob> {
  const [{ pdf }, { InvoiceDocument }] = await Promise.all([import("@react-pdf/renderer"), import("@/components/dahomey/work/invoice-pdf-document")]);
  return pdf(<InvoiceDocument invoice={invoice} {...options} />).toBlob();
}

/** The file name of an invoice: « Facture-F-2026-0042.pdf ». */
export const invoiceFileName = (invoice: Pick<Invoice, "number">, prefix = "Facture") => safeFileName(`${prefix}-${invoice.number}`, "pdf");

/** Renders the invoice and saves it. */
export async function downloadInvoicePdf(invoice: Invoice, options: InvoicePdfOptions & { fileName?: string } = {}): Promise<Blob> {
  const blob = await renderInvoicePdf(invoice, options);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = options.fileName ?? invoiceFileName(invoice, options.locale === "en" ? "Invoice" : "Facture");
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return blob;
}

export type InvoicePdfButtonProps = InvoicePdfOptions & {
  invoice: Invoice;
  /** Get the blob instead of (or as well as) a download. */
  onRendered?: (blob: Blob) => void;
  /** Save the file (default). With false, only onRendered gets it: for a preview. */
  download?: boolean;
  fileName?: string;
  label?: string;
  className?: string;
};

const TEXT = {
  fr: { idle: "Télécharger le PDF", busy: "Création du PDF…", done: "PDF prêt", failed: "Le PDF n'a pas pu être créé." },
  en: { idle: "Download PDF", busy: "Creating the PDF…", done: "PDF ready", failed: "The PDF could not be created." },
};

export function InvoicePdfButton({ invoice, onRendered, download = true, fileName, label, className, ...options }: InvoicePdfButtonProps) {
  const t = TEXT[options.locale ?? "fr"];
  const [state, setState] = React.useState<"idle" | "busy" | "done" | "failed">("idle");
  React.useEffect(() => {
    if (state !== "done") return;
    const timer = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [state]);

  const run = async () => {
    setState("busy");
    try {
      const blob = download ? await downloadInvoicePdf(invoice, { ...options, fileName }) : await renderInvoicePdf(invoice, options);
      onRendered?.(blob);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <button type="button" onClick={run} disabled={state === "busy"} aria-busy={state === "busy" || undefined} className={cn(SECONDARY, "min-w-[168px]", className)}>
        {state === "busy" ? <Icon.spinner /> : state === "done" ? <Rosette size={14} animate /> : <Icon.download className="size-3.5" />}
        {state === "busy" ? t.busy : state === "done" ? t.done : (label ?? t.idle)}
      </button>
      <LiveRegion message={state === "done" ? t.done : state === "failed" ? t.failed : ""} />
    </>
  );
}
