/*
 * The invoice as an A4 PDF document, drawn with @react-pdf/renderer (MIT). Every text from the
 * invoice goes through pdfText (no control or direction characters, bounded length) and is
 * drawn as text: nothing from the data becomes a link, a script or an attachment. The standard
 * Helvetica covers Western European text; pass `font` to embed your own for other scripts.
 */
import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

// Words are never split with a hyphen: an invoice reads better with whole words.
Font.registerHyphenationCallback((word) => [word]);
import * as React from "react";
import { formatDay, formatMoney, formatQuantity, formatRate, invoiceTotals, lineRate, lineTotal, pdfText, type Invoice, type WorkLocale } from "@/components/dahomey/work/work-core";

export type InvoicePdfLabels = {
  title: string;
  number: string;
  issued: string;
  due: string;
  from: string;
  billTo: string;
  description: string;
  quantity: string;
  unitPrice: string;
  vat: string;
  amount: string;
  subtotal: string;
  discount: string;
  net: string;
  vatLine: (rate: string) => string;
  total: string;
  amountDue: string;
  dueOn: (date: string) => string;
  notes: string;
  terms: string;
  payment: string;
  page: (n: number, total: number) => string;
};

export const INVOICE_PDF_LABELS: Record<WorkLocale, InvoicePdfLabels> = {
  fr: {
    title: "Facture",
    number: "N°",
    issued: "Émise le",
    due: "Échéance",
    from: "De",
    billTo: "Facturé à",
    description: "Description",
    quantity: "Qté",
    unitPrice: "Prix unitaire HT",
    vat: "TVA",
    amount: "Montant HT",
    subtotal: "Sous-total HT",
    discount: "Remise",
    net: "Total HT",
    vatLine: (r) => `TVA ${r}`,
    total: "Total TTC",
    amountDue: "Montant dû",
    dueOn: (d) => `à régler avant le ${d}`,
    notes: "Notes",
    terms: "Conditions",
    payment: "Paiement",
    page: (n, t) => `${n} / ${t}`,
  },
  en: {
    title: "Invoice",
    number: "No.",
    issued: "Issued",
    due: "Due",
    from: "From",
    billTo: "Bill to",
    description: "Description",
    quantity: "Qty",
    unitPrice: "Unit price",
    vat: "Tax",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    net: "Net",
    vatLine: (r) => `Tax ${r}`,
    total: "Total",
    amountDue: "Amount due",
    dueOn: (d) => `due by ${d}`,
    notes: "Notes",
    terms: "Terms",
    payment: "Payment",
    page: (n, t) => `${n} / ${t}`,
  },
};

export type InvoicePdfOptions = {
  locale?: WorkLocale;
  labels?: Partial<InvoicePdfLabels>;
  /** A hex colour for the title and the total rule (ink by default). */
  accent?: string;
  /** Legal lines printed at the foot of every page (company ids, late-payment terms). */
  mentions?: string[];
  /** Embeds a font: give the files of the regular and bold weights. */
  font?: { family: string; regular: string; bold: string };
};

const INK = "#16170f";
const MUTED = "#6b6e63";
const RULE = "#e3e2db";
const TINT = "#f3f2ee";

export function InvoiceDocument({ invoice, locale = "fr", labels: labelsProp, accent = INK, mentions = [], font }: { invoice: Invoice } & InvoicePdfOptions) {
  const labels = { ...INVOICE_PDF_LABELS[locale], ...labelsProp };
  if (font) Font.register({ family: font.family, fonts: [{ src: font.regular }, { src: font.bold, fontWeight: 700 }] });
  const family = font?.family ?? "Helvetica";
  const bold = font ? { fontFamily: font.family, fontWeight: 700 as const } : { fontFamily: "Helvetica-Bold" };
  const t = invoiceTotals(invoice);
  const money = (minor: number) => pdfText(formatMoney(minor, invoice.currency, { locale }));
  const day = (d: string) => pdfText(formatDay(d, locale, "long"));
  const perLine = invoice.vatMode === "line";

  const s = StyleSheet.create({
    page: { fontFamily: family, fontSize: 9.5, color: INK, paddingTop: 48, paddingBottom: 64, paddingHorizontal: 48, lineHeight: 1.45 },
    row: { flexDirection: "row" },
    label: { fontSize: 7.5, color: MUTED, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 4 },
    muted: { color: MUTED },
    th: { fontSize: 7.5, color: MUTED, letterSpacing: 0.6, textTransform: "uppercase" },
    cell: { paddingVertical: 7 },
    num: { textAlign: "right" },
  });
  const cols = perLine ? { qty: 44, price: 82, vat: 48, amount: 86 } : { qty: 48, price: 96, vat: 0, amount: 96 };

  return (
    <Document title={pdfText(`${labels.title} ${invoice.number}`, 120)} author={pdfText(invoice.from.name, 120)} language={locale} creator="Dahomey" producer="Dahomey">
      <Page size="A4" style={s.page}>
        <View style={[s.row, { justifyContent: "space-between", marginBottom: 32 }]}>
          <View style={{ maxWidth: 260 }}>
            <Text style={[bold, { fontSize: 12, lineHeight: 1.3, marginBottom: 4 }]}>{pdfText(invoice.from.name, 120)}</Text>
            <Text style={s.muted}>{pdfText(invoice.from.details, 600)}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[bold, { fontSize: 22, lineHeight: 1.15, color: accent, letterSpacing: -0.4, marginBottom: 8 }]}>{labels.title}</Text>
            {(
              [
                [labels.number, pdfText(invoice.number, 40)],
                [labels.issued, day(invoice.issueDate)],
                [labels.due, day(invoice.dueDate)],
              ] as const
            ).map(([k, v]) => (
              <View key={k} style={[s.row, { gap: 12 }]}>
                <Text style={s.muted}>{k}</Text>
                <Text style={{ minWidth: 92, textAlign: "right" }}>{v}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[s.row, { justifyContent: "space-between", marginBottom: 28, gap: 24 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>{labels.billTo}</Text>
            <Text style={[bold, { marginBottom: 2 }]}>{pdfText(invoice.to.name, 120)}</Text>
            <Text style={s.muted}>{pdfText(invoice.to.details, 600)}</Text>
          </View>
          <View style={{ width: 200, backgroundColor: TINT, borderRadius: 6, padding: 12, alignItems: "flex-end" }}>
            <Text style={s.label}>{labels.amountDue}</Text>
            <Text style={[bold, { fontSize: 18, lineHeight: 1.2, marginVertical: 2 }]}>{money(t.total)}</Text>
            <Text style={[s.muted, { fontSize: 8 }]}>{labels.dueOn(day(invoice.dueDate))}</Text>
          </View>
        </View>

        <View style={[s.row, { borderBottomWidth: 1, borderBottomColor: INK, paddingBottom: 5 }]} fixed>
          <Text style={[s.th, { flex: 1 }]}>{labels.description}</Text>
          <Text style={[s.th, s.num, { width: cols.qty }]}>{labels.quantity}</Text>
          <Text style={[s.th, s.num, { width: cols.price }]}>{labels.unitPrice}</Text>
          {perLine && <Text style={[s.th, s.num, { width: cols.vat }]}>{labels.vat}</Text>}
          <Text style={[s.th, s.num, { width: cols.amount }]}>{labels.amount}</Text>
        </View>
        {invoice.lines.map((line) => (
          <View key={line.id} style={[s.row, { borderBottomWidth: 0.6, borderBottomColor: RULE }]} wrap={false}>
            <Text style={[s.cell, { flex: 1, paddingRight: 12 }]}>{pdfText(line.description, 500)}</Text>
            <Text style={[s.cell, s.num, { width: cols.qty }]}>{pdfText(formatQuantity(line.quantity, locale))}</Text>
            <Text style={[s.cell, s.num, { width: cols.price }]}>{money(line.unitPrice)}</Text>
            {perLine && <Text style={[s.cell, s.num, { width: cols.vat }]}>{pdfText(formatRate(lineRate(invoice, line), locale))}</Text>}
            <Text style={[s.cell, s.num, { width: cols.amount }]}>{money(lineTotal(line))}</Text>
          </View>
        ))}

        <View style={{ alignSelf: "flex-end", width: 230, marginTop: 16 }} wrap={false}>
          {[
            [labels.subtotal, money(t.subtotal)] as const,
            ...(t.discount ? ([[labels.discount, `-${money(t.discount)}`], [labels.net, money(t.net)]] as const) : []),
            ...t.vat.map((v) => [labels.vatLine(pdfText(formatRate(v.rate, locale))), money(v.amount)] as const),
          ].map(([k, v]) => (
            <View key={k} style={[s.row, { justifyContent: "space-between", paddingVertical: 2.5 }]}>
              <Text style={s.muted}>{k}</Text>
              <Text>{v}</Text>
            </View>
          ))}
          <View style={[s.row, { justifyContent: "space-between", borderTopWidth: 1, borderTopColor: accent, marginTop: 6, paddingTop: 7 }]}>
            <Text style={[bold, { fontSize: 11 }]}>{labels.total}</Text>
            <Text style={[bold, { fontSize: 11 }]}>{money(t.total)}</Text>
          </View>
        </View>

        <View style={[s.row, { gap: 20, marginTop: 32 }]} wrap={false}>
          {(
            [
              [labels.notes, invoice.notes],
              [labels.terms, invoice.terms],
              [labels.payment, invoice.payment],
            ] as const
          )
            .filter(([, v]) => v && v.trim())
            .map(([k, v]) => (
              <View key={k} style={{ flex: 1 }}>
                <Text style={s.label}>{k}</Text>
                <Text style={s.muted}>{pdfText(v, 1200)}</Text>
              </View>
            ))}
        </View>

        {mentions.length > 0 && (
          <Text fixed style={{ position: "absolute", left: 48, right: 110, bottom: 26, fontSize: 7, color: MUTED, lineHeight: 1.4 }}>
            {mentions.map((m) => pdfText(m, 400)).join("\n")}
          </Text>
        )}
        <Text fixed style={{ position: "absolute", right: 48, bottom: 26, fontSize: 7, color: MUTED }} render={({ pageNumber, totalPages }) => labels.page(pageNumber, totalPages)} />
      </Page>
    </Document>
  );
}
