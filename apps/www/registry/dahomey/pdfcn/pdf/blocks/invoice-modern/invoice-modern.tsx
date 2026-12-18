/**
 * Facture moderne, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeyValue } from "../../key-value/key-value";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { Section } from "../../section/section";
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

import type { InvoiceModernData } from "./invoice-modern.types";

// Sample data — replace with your own props or data source
const sampleData: InvoiceModernData = {
  billTo: {
    address: "Avenue Steinmetz, 3e étage",
    email: "factures@lagune-numerique.example",
    name: "Lagune Numérique",
    phone: "+229 01 97 65 43",
  },
  companyAddress: "Cotonou, Bénin",
  companyEmail: "bonjour@atelier-lagune.example",
  companyName: "Atelier Lagune",
  dueDate: "20 mars 2026",
  invoiceDate: "18 février 2026",
  invoiceNumber: "FAC-2026-002",
  items: [
    { description: "Intégration d'API", quantity: 1, unitPrice: 15_000 },
    { description: "Référencement", quantity: 2, unitPrice: 5500 },
    { description: "Audit de sécurité", quantity: 1, unitPrice: 7200 },
  ],
  notes: "Paiement à 30 jours. Merci pour votre confiance.",
  paymentTerms: {
    dueDate: "20 mars 2026",
    gst: "IFU 3202600123456",
    method: "Virement bancaire",
  },
  subtitle: "Conseil et design numérique",
  summary: {
    subtotal: 33_200,
    tax: 2324,
    total: 35_524,
  },
};

const InvoiceModernContent = ({ data }: { data: InvoiceModernData }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    dividerCol: {
      backgroundColor: theme.colors.border,
      marginRight: 12,
      width: 1,
    },
    metaCol: {
      flex: 1,
      paddingRight: 12,
    },
    metaLabel: {
      color: theme.colors.mutedForeground,
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 0.5,
      marginBottom: 3,
      textTransform: "uppercase",
    },
    metaRow: {
      flexDirection: "row",
      marginBottom: theme.spacing.sectionGap,
    },
    metaValue: {
      color: theme.colors.foreground,
      fontSize: 9,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
  });

  return (
    <Document title={`Facture ${data.invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="branded"
          title={data.companyName}
          subtitle={`${data.subtitle}  ·  ${data.companyAddress}  ·  ${data.companyEmail}`}
        />
        <View style={styles.metaRow}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel} noMargin>
              Facture n°
            </Text>
            <Text
              style={{ ...styles.metaValue, fontSize: 11, fontWeight: "bold" }}
              noMargin
            >
              {data.invoiceNumber}
            </Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel} noMargin>
              Date de facture
            </Text>
            <Text style={styles.metaValue} noMargin>
              {data.invoiceDate}
            </Text>
          </View>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel} noMargin>
              Échéance
            </Text>
            <Text style={styles.metaValue} noMargin>
              {data.dueDate}
            </Text>
          </View>
          <View style={styles.dividerCol} />
          <View style={{ flex: 2 }}>
            <Text style={styles.metaLabel} noMargin>
              Facturé à
            </Text>
            <Text style={{ ...styles.metaValue, fontWeight: "bold" }} noMargin>
              {data.billTo.name}
            </Text>
            <Text
              style={{
                ...styles.metaValue,
                color: theme.colors.mutedForeground,
              }}
              noMargin
            >
              {data.billTo.address}
            </Text>
            <Text
              style={{
                ...styles.metaValue,
                color: theme.colors.mutedForeground,
              }}
              noMargin
            >
              {data.billTo.email}
            </Text>
            <Text
              style={{
                ...styles.metaValue,
                color: theme.colors.mutedForeground,
              }}
              noMargin
            >
              {data.billTo.phone}
            </Text>
          </View>
        </View>
        <Table variant="primary-header">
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
              // biome-ignore lint/suspicious/noArrayIndexKey: invoice items have no stable id
              <TableRow key={index}>
                <TableCell>{item.description}</TableCell>
                <TableCell align="center">{`${item.quantity}`}</TableCell>
                <TableCell align="right">{`${item.unitPrice.toLocaleString("fr-FR")} €`}</TableCell>
                <TableCell align="right">{`${(item.quantity * item.unitPrice).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Section noWrap style={{ flexDirection: "row", marginTop: 16 }}>
          <View style={{ flex: 1, paddingRight: 20 }}>
            <Text style={styles.metaLabel} noMargin>
              Mode de paiement
            </Text>
            <Text variant="xs" noMargin>
              {data.paymentTerms.method}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.paymentTerms.gst}
            </Text>
          </View>
          <View style={{ width: 220 }}>
            <KeyValue
              size="sm"
              dividerThickness={1}
              items={[
                {
                  key: "Sous-total",
                  value: `${data.summary.subtotal.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                },
                { key: "TVA (7 %)", value: `${data.summary.tax.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                {
                  key: "Total dû",
                  keyStyle: { fontSize: 12, fontWeight: "bold" },
                  value: `${data.summary.total.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                  valueStyle: { fontSize: 12, fontWeight: "bold" },
                },
              ]}
              divided
            />
          </View>
        </Section>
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

export const InvoiceModernDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: InvoiceModernData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <InvoiceModernContent data={data} />
  </PdfcnThemeProvider>
);
