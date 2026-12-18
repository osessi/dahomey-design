/**
 * Facture de consultant, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeyValue } from "../../key-value/key-value";
import { PageFooter } from "../../page-footer/page-footer";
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

import type { InvoiceConsultantData } from "./invoice-consultant.types";

const sampleData: InvoiceConsultantData = {
  client: {
    address: "Zone portuaire, bâtiment C",
    company: "Atlantique Fret",
    email: "aicha.bello@atlantique-fret.example",
    name: "Aïcha Bello",
  },
  companyAddress: "Cotonou, Bénin · bonjour@atelier-lagune.example",
  companyName: "Atelier Lagune",
  consultant: {
    email: "koffi.mensah@atelier-lagune.example",
    name: "Koffi Mensah",
    title: "Consultant technique principal",
  },
  dueDate: "28 mars 2026",
  invoiceDate: "26 février 2026",
  invoiceNumber: "FAC-2026-006",
  notes:
    "Prestations de février 2026. Heures vérifiées et validées par le client.",
  paymentTerms: {
    dueDate: "28 mars 2026",
    method: "Virement ou chèque",
  },
  projectRef: "PROJ-2026-AF-001",
  services: [
    { description: "Revue d'architecture et planification", hours: 16, rate: 175 },
    { description: "Revue de code et optimisation", hours: 24, rate: 150 },
    { description: "Documentation technique", hours: 12, rate: 125 },
    { description: "Formation de l'équipe et transfert", hours: 8, rate: 200 },
  ],
  subtitle: "Conseil technique indépendant",
  summary: {
    subtotal: 9500,
    tax: 475,
    total: 9975,
    totalHours: 60,
  },
};

const InvoiceConsultantContent = ({
  data,
}: {
  data: InvoiceConsultantData;
}) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    calloutNote: {
      backgroundColor: theme.colors.muted,
      borderLeftColor: theme.colors.info,
      borderLeftStyle: "solid",
      borderLeftWidth: 3,
      marginTop: 16,
      paddingLeft: 12,
      paddingVertical: 8,
    },
    companyInfo: {
      flex: 1,
    },
    headerRow: {
      alignItems: "flex-start",
      borderBottomColor: theme.colors.primary,
      borderBottomStyle: "solid",
      borderBottomWidth: 2,
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: theme.spacing.sectionGap,
      paddingBottom: theme.spacing.componentGap,
    },
    hoursBadge: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.primitives.borderRadius.sm,
      color: theme.colors.primaryForeground,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    hoursBox: {
      flex: 1,
      paddingRight: 24,
    },
    invoiceInfo: {
      alignItems: "flex-end",
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
    partiesRow: {
      flexDirection: "row",
      gap: 40,
      marginBottom: theme.spacing.sectionGap,
    },
    partyColumn: {
      flex: 1,
    },
    partyLabel: {
      borderBottomColor: theme.colors.border,
      borderBottomStyle: "solid",
      borderBottomWidth: 1,
      color: theme.colors.primary,
      fontSize: 9,
      fontWeight: "bold",
      letterSpacing: 0.6,
      marginBottom: 6,
      paddingBottom: 4,
      textTransform: "uppercase",
    },
    projectRef: {
      alignItems: "center",
      backgroundColor: theme.colors.muted,
      borderRadius: theme.primitives.borderRadius.sm,
      flexDirection: "row",
      gap: 8,
      marginBottom: theme.spacing.sectionGap,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    summaryRow: {
      flexDirection: "row",
      marginTop: 20,
    },
    totalsBox: {
      width: 250,
    },
  });

  return (
    <Document title={`Facture ${data.invoiceNumber}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.companyInfo}>
            <Text variant="xl" weight="bold" noMargin>
              {data.companyName}
            </Text>
            <Text variant="sm" color="mutedForeground" noMargin>
              {data.subtitle}
            </Text>
            <Text variant="xs" color="mutedForeground" noMargin>
              {data.companyAddress}
            </Text>
          </View>
          <View style={styles.invoiceInfo}>
            <Text
              variant="xs"
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Facture
            </Text>
            <Text variant="lg" weight="bold" noMargin>
              {data.invoiceNumber}
            </Text>
            <Text variant="xs" color="mutedForeground" noMargin>
              {data.invoiceDate}
            </Text>
            <Text variant="xs" color="mutedForeground" noMargin>
              Échéance : {data.dueDate}
            </Text>
          </View>
        </View>
        {data.projectRef && (
          <View style={styles.projectRef}>
            <Text
              variant="xs"
              weight="semibold"
              color="mutedForeground"
              noMargin
            >
              Référence projet :
            </Text>
            <Text variant="xs" weight="bold" noMargin>
              {data.projectRef}
            </Text>
          </View>
        )}
        <View style={styles.partiesRow}>
          <View style={styles.partyColumn}>
            <Text style={styles.partyLabel} noMargin>
              Émetteur (consultant)
            </Text>
            <Text variant="sm" weight="semibold" noMargin>
              {data.consultant.name}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.consultant.title}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.consultant.email}
            </Text>
          </View>
          <View style={styles.partyColumn}>
            <Text style={styles.partyLabel} noMargin>
              Facturé à (client)
            </Text>
            <Text variant="sm" weight="semibold" noMargin>
              {data.client.name}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.client.company}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.client.address}
            </Text>
            <Text variant="xs" noMargin color="mutedForeground">
              {data.client.email}
            </Text>
          </View>
        </View>
        <Table variant="line">
          <TableHeader>
            <TableRow header>
              <TableCell>Prestation</TableCell>
              <TableCell align="center">Heures</TableCell>
              <TableCell align="right">Taux (€/h)</TableCell>
              <TableCell align="right">Montant</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.services.map((service, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static PDF list, no reordering
              <TableRow key={index}>
                <TableCell>{service.description}</TableCell>
                <TableCell align="center">{`${service.hours}`}</TableCell>
                <TableCell align="right">{`${service.rate} €`}</TableCell>
                <TableCell align="right">{`${(service.hours * service.rate).toLocaleString("fr-FR")} €`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Section noWrap style={styles.summaryRow}>
          <View style={styles.hoursBox}>
            <View style={styles.hoursBadge}>
              <Text
                style={{
                  color: theme.colors.primaryForeground,
                  fontSize: 9,
                  fontWeight: "bold",
                }}
                noMargin
              >
                Total Heures: {data.summary.totalHours}
              </Text>
            </View>
            <Text variant="xs" color="mutedForeground" style={{ marginTop: 8 }}>
              Payment: {data.paymentTerms.method}
            </Text>
          </View>
          <View style={styles.totalsBox}>
            <KeyValue
              size="sm"
              dividerThickness={1}
              items={[
                {
                  key: "Sous-total",
                  value: `${data.summary.subtotal.toLocaleString("fr-FR")} €`,
                },
                { key: "TVA (5 %)", value: `${data.summary.tax.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                {
                  key: "Montant dû",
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
        </Section>
        {data.notes && (
          <View style={styles.calloutNote}>
            <Text variant="xs" color="mutedForeground">
              {data.notes}
            </Text>
          </View>
        )}
        <PageFooter
          leftText="Facture de prestations, à conserver"
          rightText="Page 1 sur 1"
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const InvoiceConsultantDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: InvoiceConsultantData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <InvoiceConsultantContent data={data} />
  </PdfcnThemeProvider>
);
