/**
 * Facture entreprise, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeyValue } from "../../key-value/key-value";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PdfImage } from "../../pdf-image/pdf-image";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../table/table";
import { Text } from "../../text/text";
import {
  PdfcnThemeProvider,
  usePdfcnTheme,
} from "../../theme-provider";
import {
  View,
  StyleSheet,
  Document,
  Page,
} from "../../../lib/pdf-primitives";
import type { PdfcnTheme } from "../../../types/pdf-themes";

import type { InvoiceCorporateData } from "./invoice-corporate.types";

const sampleData: InvoiceCorporateData = {
  billTo: {
    address: "Boulevard de la Marina, tour B",
    email: "comptabilite@atlantique-fret.example",
    name: "Atlantique Fret",
    phone: "+229 01 97 99 99",
  },
  companyAddress: "Cotonou, Bénin",
  companyEmail: "bonjour@atelier-lagune.example",
  companyName: "Atelier Lagune",
  dueDate: "24 mars 2026",
  invoiceDate: "22 février 2026",
  invoiceNumber: "FAC-2026-004",
  items: [
    {
      description: "Licence logicielle entreprise",
      quantity: 5,
      unitPrice: 4500,
    },
    { description: "Mise en service", quantity: 1, unitPrice: 18_000 },
    {
      description: "Atelier de formation (par séance)",
      quantity: 3,
      unitPrice: 2500,
    },
    { description: "Forfait d'assistance annuel", quantity: 1, unitPrice: 8500 },
  ],
  logo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='none' stroke='%2318181b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 5q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 12q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 19q2.5 2 5 0t5 0 5 0 5 0'/%3E%3C/svg%3E",
  notes:
    "Paiement à 30 jours. Questions : comptabilite@atelier-lagune.example",
  paymentTerms: {
    dueDate: "24 mars 2026",
    gst: "IFU 3202600987654",
    method: "Virement sur compte professionnel",
  },
  subtitle: "Conseil et design numérique",
  summary: {
    subtotal: 56_500,
    tax: 4520,
    total: 61_020,
  },
};

const InvoiceCorporateContent = ({ data }: { data: InvoiceCorporateData }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    infoColumn: {
      flex: 1,
    },
    infoGrid: {
      flexDirection: "row",
      gap: 24,
      marginBottom: theme.spacing.sectionGap,
    },
    infoLabel: {
      color: theme.colors.mutedForeground,
      fontSize: 9,
      fontWeight: "bold",
      letterSpacing: 0.6,
      marginBottom: 6,
      textTransform: "uppercase",
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
    summaryCard: {
      backgroundColor: theme.colors.muted,
      borderRadius: theme.primitives.borderRadius.md,
      marginTop: 20,
      padding: 16,
    },
    summaryRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
    },
  });

  return (
    <Document title={`Facture ${data.invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="logo-right"
          logo={
            <PdfImage
              src={data.logo ?? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='none' stroke='%2318181b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 5q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 12q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 19q2.5 2 5 0t5 0 5 0 5 0'/%3E%3C/svg%3E"}
              width={56}
              height={56}
              style={{ margin: 0 }}
            />
          }
          title={data.companyName}
          subtitle={`${data.subtitle}  ·  ${data.companyAddress}`}
          style={{ marginBottom: theme.spacing.sectionGap }}
        />
        <View style={styles.infoGrid}>
          <View style={styles.infoColumn}>
            <Text style={styles.infoLabel} noMargin>
              Détails de la facture
            </Text>
            <KeyValue
              size="sm"
              items={[
                { key: "Facture n°", value: data.invoiceNumber },
                { key: "Date d'émission", value: data.invoiceDate },
                { key: "Échéance", value: data.dueDate },
                { key: "Paiement", value: data.paymentTerms.method },
              ]}
            />
          </View>
          <View style={styles.infoColumn}>
            <Text style={styles.infoLabel} noMargin>
              Facturé à
            </Text>
            <Text variant="sm" weight="semibold" noMargin>
              {data.billTo.name}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.billTo.address}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.billTo.email}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.billTo.phone}
            </Text>
          </View>
        </View>
        <Table variant="bordered">
          <TableHeader>
            <TableRow header>
              <TableCell>Désignation</TableCell>
              <TableCell align="center">Qté</TableCell>
              <TableCell align="right">Prix unitaire</TableCell>
              <TableCell align="right">Montant</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((item, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static PDF list, no reordering
              <TableRow key={index}>
                <TableCell>{item.description}</TableCell>
                <TableCell align="center">{`${item.quantity}`}</TableCell>
                <TableCell align="right">{`${item.unitPrice.toLocaleString("fr-FR")} €`}</TableCell>
                <TableCell align="right">{`${(item.quantity * item.unitPrice).toLocaleString("fr-FR")} €`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={{ width: 260 }}>
              <KeyValue
                size="md"
                dividerThickness={1}
                dividerColor="border"
                items={[
                  {
                    key: "Sous-total",
                    value: `${data.summary.subtotal.toLocaleString("fr-FR")} €`,
                  },
                  { key: "TVA (8 %)", value: `${data.summary.tax.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                  {
                    key: "Total dû",
                    keyStyle: { fontSize: 13, fontWeight: "bold" },
                    value: `${data.summary.total.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                    valueStyle: {
                      color: theme.colors.primary,
                      fontSize: 14,
                      fontWeight: "bold",
                    },
                  },
                ]}
                divided
              />
            </View>
          </View>
        </View>
        <PageFooter
          leftText={data.notes}
          rightText="Page 1 sur 1"
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const InvoiceCorporateDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: InvoiceCorporateData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <InvoiceCorporateContent data={data} />
  </PdfcnThemeProvider>
);
