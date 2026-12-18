/**
 * Facture d'agence créative, from pdfcn (https://pdfcn.dev).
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

import type { InvoiceCreativeData } from "./invoice-creative.types";

const sampleData: InvoiceCreativeData = {
  billTo: {
    address: "Quartier Haie Vive, atelier 5",
    email: "studio@agence-akasso.example",
    name: "Agence Akasso",
    phone: "+229 01 97 76 54",
  },
  companyAddress: "Cotonou, Bénin · bonjour@atelier-lagune.example",
  companyName: "Atelier Lagune",
  dueDate: "26 mars 2026",
  invoiceDate: "24 février 2026",
  invoiceNumber: "FAC-2026-005",
  items: [
    { description: "Identité visuelle", quantity: 1, unitPrice: 8500 },
    {
      description: "Supports de communication",
      quantity: 1,
      unitPrice: 4200,
    },
    {
      description: "Visuels réseaux sociaux (par lot)",
      quantity: 4,
      unitPrice: 750,
    },
    { description: "Animation (30 s)", quantity: 2, unitPrice: 3500 },
  ],
  notes:
    "Créations protégées par le droit d'auteur. Les droits d'usage sont cédés au paiement.",
  paymentTerms: {
    dueDate: "26 mars 2026",
    gst: "IFU 3202600456789",
    method: "Carte, Mobile Money ou virement",
  },
  subtitle: "Conseil et design numérique",
  summary: {
    subtotal: 22_700,
    tax: 1475.5,
    total: 24_175.5,
  },
};

const InvoiceCreativeContent = ({ data }: { data: InvoiceCreativeData }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    accentBlock: {
      backgroundColor: theme.colors.muted,
      borderLeftColor: theme.colors.accent,
      borderLeftStyle: "solid",
      borderLeftWidth: 4,
      marginBottom: theme.spacing.sectionGap,
      paddingLeft: 14,
      paddingVertical: 10,
    },
    badgeLabel: {
      color: theme.colors.primaryForeground,
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 1.2,
      marginBottom: 2,
      textTransform: "uppercase",
    },
    badgeNumber: {
      color: theme.colors.primaryForeground,
      fontSize: 16,
      fontWeight: "bold",
    },
    heroSection: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: theme.spacing.sectionGap,
    },
    infoColumn: {
      flex: 1,
    },
    infoGrid: {
      flexDirection: "row",
      gap: 32,
    },
    invoiceBadge: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.primitives.borderRadius.md,
      paddingHorizontal: 20,
      paddingVertical: 14,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
    sectionLabel: {
      color: theme.colors.accent,
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 0.8,
      marginBottom: 6,
      textTransform: "uppercase",
    },
    summaryLeft: {
      flex: 1,
      paddingRight: 20,
    },
    summaryRight: {
      backgroundColor: theme.colors.muted,
      borderRadius: theme.primitives.borderRadius.sm,
      padding: 14,
      width: 240,
    },
    summarySection: {
      flexDirection: "row",
      marginTop: 24,
    },
  });

  return (
    <Document title={`Facture ${data.invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.heroSection}>
          <View style={{ flex: 1 }}>
            <PageHeader
              variant="centered"
              title={data.companyName}
              subtitle={`${data.subtitle}  ·  ${data.companyAddress}`}
              marginBottom={0}
            />
          </View>
          <View style={styles.invoiceBadge}>
            <Text style={styles.badgeLabel} noMargin>
              Facture
            </Text>
            <Text style={styles.badgeNumber} noMargin>
              {data.invoiceNumber}
            </Text>
          </View>
        </View>
        <View style={styles.accentBlock}>
          <View style={styles.infoGrid}>
            <View style={styles.infoColumn}>
              <Text style={styles.sectionLabel} noMargin>
                Facturé à
              </Text>
              <Text variant="sm" weight="semibold" noMargin>
                {data.billTo.name}
              </Text>
              <Text variant="xs" noMargin color="mutedForeground">
                {data.billTo.address}
              </Text>
              <Text variant="xs" noMargin color="mutedForeground">
                {data.billTo.email} · {data.billTo.phone}
              </Text>
            </View>
            <View style={styles.infoColumn}>
              <Text style={styles.sectionLabel} noMargin>
                Facture
              </Text>
              <KeyValue
                size="sm"
                items={[
                  { key: "Date d'émission", value: data.invoiceDate },
                  { key: "Échéance", value: data.dueDate },
                  { key: "Paiement", value: data.paymentTerms.method },
                ]}
              />
            </View>
          </View>
        </View>
        <Table variant="striped" zebraStripe>
          <TableHeader>
            <TableRow header>
              <TableCell>Livrable</TableCell>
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
        <Section noWrap style={styles.summarySection}>
          <View style={styles.summaryLeft}>
            <Text style={styles.sectionLabel} noMargin>
              Notes et conditions
            </Text>
            <Text variant="xs" color="mutedForeground">
              {data.notes}
            </Text>
            <Text variant="xs" color="mutedForeground" style={{ marginTop: 4 }}>
              GST: {data.paymentTerms.gst}
            </Text>
          </View>
          <View style={styles.summaryRight}>
            <KeyValue
              size="sm"
              dividerThickness={1}
              items={[
                {
                  key: "Sous-total",
                  value: `${data.summary.subtotal.toLocaleString("fr-FR")} €`,
                },
                { key: "TVA (6,5 %)", value: `${data.summary.tax.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                {
                  key: "Total",
                  keyStyle: { fontSize: 13, fontWeight: "bold" },
                  value: `${data.summary.total.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                  valueStyle: {
                    color: theme.colors.accent,
                    fontSize: 14,
                    fontWeight: "bold",
                  },
                },
              ]}
              divided
            />
          </View>
        </Section>
        <PageFooter
          variant="centered"
          centerText="Merci de nous avoir confié vos créations."
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const InvoiceCreativeDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: InvoiceCreativeData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <InvoiceCreativeContent data={data} />
  </PdfcnThemeProvider>
);
