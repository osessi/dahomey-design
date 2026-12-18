/**
 * Ordre de travail, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from "../../badge/badge";
import type { BadgeVariant } from "../../badge/badge";
import { KeyValue } from "../../key-value/key-value";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PdfImage } from "../../pdf-image/pdf-image";
import { Section } from "../../section/section";
import { PdfSignatureBlock } from "../../signature/signature";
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

import type { WorkOrderData, WorkOrderPriority } from "./work-order.types";

// Sample data — replace with your own props or data source
const sampleData: WorkOrderData = {
  accentColor: "#ea580c",
  companyName: "Atelier Mensah Maintenance",
  customer: {
    accountNumber: "CLI-10234",
    address: "Rue du Gouverneur, Cotonou",
    name: "Résidence de la Lagune",
    phone: "+229 01 97 01 99",
  },
  customerNotes: "Intervention à faire avant l'état des lieux de fin de mois.",
  date: "10 septembre 2026",
  equipment: {
    description: "Lave-vaisselle professionnel",
    location: "Cuisine, logement 4B",
    makeModel: "Modèle LVP-450",
    serialNumber: "LVP-2024-88712",
  },
  jobType: "Réparation",
  labor: [
    {
      description: "Diagnostic et réparation",
      hours: 2.5,
      rate: 95,
      technician: "Romaric Dossou",
    },
  ],
  parts: [
    {
      description: "Pompe de vidange",
      partNumber: "PMP-001",
      qty: 1,
      unitPrice: 89.99,
    },
    {
      description: "Kit de tuyau de vidange",
      partNumber: "TUY-012",
      qty: 1,
      unitPrice: 24.5,
    },
  ],
  priority: "Élevée",
  taxRate: 0.0825,
  technician: "Romaric Dossou",
  technicianNotes:
    "Pompe de vidange bouchée. Pompe et tuyau remplacés, appareil testé.",
  warrantyInfo: "Pièces et main-d'œuvre garanties 90 jours.",
  workOrderNumber: "OT-2026-0452",
};

const PRIORITY_BADGE_VARIANT: Record<WorkOrderPriority, BadgeVariant> = {
  "Élevée": "warning",
  "Faible": "default",
  "Moyenne": "info",
  "Urgente": "destructive",
};

const WorkOrderContent = ({ data }: { data: WorkOrderData }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    checkbox: {
      borderColor: theme.colors.foreground,
      borderStyle: "solid",
      borderWidth: 1,
      height: 10,
      width: 10,
    },
    checkboxRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
      marginTop: theme.spacing.componentGap,
    },
    col: {
      flex: 1,
      paddingRight: 15,
    },
    label: {
      fontSize: 9,
      fontWeight: "bold",
      marginBottom: 2,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
    row: {
      flexDirection: "row",
    },
    section: {
      marginBottom: theme.spacing.componentGap,
    },
    sectionSpaced: {
      marginBottom: theme.spacing.componentGap,
      marginTop: theme.spacing.componentGap,
    },
    signature: {
      marginBottom: 0,
      marginTop: 0,
    },
  });

  const partsTotal = data.parts.reduce(
    (sum, part) => sum + part.qty * part.unitPrice,
    0
  );
  const laborTotal = data.labor.reduce(
    (sum, item) => sum + item.hours * item.rate,
    0
  );
  const taxRate = data.taxRate ?? 0;
  const tax = (partsTotal + laborTotal) * taxRate;
  const grandTotal = partsTotal + laborTotal + tax;

  return (
    <Document title={`Ordre de travail ${data.workOrderNumber}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="logo-left"
          logo={
            data.companyLogo ? (
              <PdfImage src={data.companyLogo} style={{ margin: 0 }} />
            ) : undefined
          }
          title={data.companyName}
          subtitle="Ordre de travail"
          rightText={`OT n° ${data.workOrderNumber}`}
          rightSubText={`Date : ${data.date}`}
          style={styles.section}
        />

        <Section
          noWrap
          spacing="none"
          style={{
            ...styles.row,
            ...styles.section,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ alignItems: "center", flexDirection: "row", gap: 8 }}>
            <Text
              style={{ fontSize: 9, fontWeight: "bold" }}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Priorité
            </Text>
            <Badge
              label={data.priority}
              variant={PRIORITY_BADGE_VARIANT[data.priority]}
              size="sm"
            />
          </View>
          <Badge label={data.jobType} variant="outline" size="sm" />
        </Section>

        <Section
          noWrap
          spacing="none"
          style={{ ...styles.row, ...styles.section }}
        >
          <View style={styles.col}>
            <Text
              style={styles.label}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Client
            </Text>
            <Text noMargin variant="xs">
              {data.customer.name}
            </Text>
            <Text noMargin variant="xs">
              {data.customer.address}
            </Text>
            <Text noMargin variant="xs">
              {data.customer.phone}
            </Text>
            {data.customer.email ? (
              <Text noMargin variant="xs">
                {data.customer.email}
              </Text>
            ) : null}
            {data.customer.accountNumber ? (
              <Text noMargin variant="xs">
                {`Compte n° ${data.customer.accountNumber}`}
              </Text>
            ) : null}
          </View>
          <View style={styles.col}>
            <Text
              style={styles.label}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Intervention
            </Text>
            <Text noMargin variant="xs">
              {`Technicien : ${data.technician}`}
            </Text>
            <Text noMargin variant="xs">
              {`Type : ${data.jobType}`}
            </Text>
          </View>
          <View style={styles.col}>
            <Text
              style={styles.label}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Équipement
            </Text>
            <Text noMargin variant="xs">
              {data.equipment.description}
            </Text>
            {data.equipment.makeModel ? (
              <Text noMargin variant="xs">
                {data.equipment.makeModel}
              </Text>
            ) : null}
            {data.equipment.serialNumber ? (
              <Text noMargin variant="xs">
                {`N° de série : ${data.equipment.serialNumber}`}
              </Text>
            ) : null}
            {data.equipment.location ? (
              <Text noMargin variant="xs">
                {`Emplacement : ${data.equipment.location}`}
              </Text>
            ) : null}
          </View>
        </Section>

        <Section spacing="none">
          <Text
            style={styles.label}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Pièces utilisées
          </Text>
          <Table variant="grid" zebraStripe>
            <TableHeader>
              <TableRow header>
                <TableCell>Réf.</TableCell>
                <TableCell>Désignation</TableCell>
                <TableCell align="center">Qté</TableCell>
                <TableCell align="right">Prix unitaire</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.parts.map((part, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: parts have no stable id
                <TableRow key={index}>
                  <TableCell>{part.partNumber}</TableCell>
                  <TableCell>{part.description}</TableCell>
                  <TableCell align="center">{`${part.qty}`}</TableCell>
                  <TableCell align="right">{`${part.unitPrice.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
                  <TableCell align="right">{`${(part.qty * part.unitPrice).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section spacing="none">
          <Text
            style={styles.label}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Main-d'œuvre
          </Text>
          <Table variant="grid" zebraStripe>
            <TableHeader>
              <TableRow header>
                <TableCell>Désignation</TableCell>
                <TableCell>Technicien</TableCell>
                <TableCell align="center">Heures</TableCell>
                <TableCell align="right">Taux</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.labor.map((item, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: labor entries have no stable id
                <TableRow key={index}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.technician}</TableCell>
                  <TableCell align="center">{`${item.hours}`}</TableCell>
                  <TableCell align="right">{`${item.rate.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
                  <TableCell align="right">{`${(item.hours * item.rate).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>

        <Section
          noWrap
          spacing="none"
          style={{ ...styles.row, ...styles.section }}
        >
          <View style={{ flex: 1, paddingRight: 15 }}>
            {data.technicianNotes ? (
              <View>
                <Text
                  style={styles.label}
                  color="mutedForeground"
                  transform="uppercase"
                  noMargin
                >
                  Notes du technicien
                </Text>
                <Text noMargin variant="xs">
                  {data.technicianNotes}
                </Text>
              </View>
            ) : null}
          </View>
          <View style={{ marginLeft: "auto", width: 200 }}>
            <KeyValue
              size="sm"
              dividerThickness={1}
              items={[
                { key: "Total pièces", value: `${partsTotal.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                { key: "Total main-d'œuvre", value: `${laborTotal.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` },
                {
                  key: `TVA (${(taxRate * 100).toFixed(2)} %)`,
                  value: `${tax.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                },
                {
                  key: "Total général",
                  keyStyle: { fontSize: 12, fontWeight: "bold" },
                  value: `${grandTotal.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`,
                  valueStyle: { fontSize: 12, fontWeight: "bold" },
                },
              ]}
              divided
            />
          </View>
        </Section>

        {data.customerNotes ? (
          <Section spacing="none" style={styles.sectionSpaced}>
            <Text
              style={styles.label}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Notes du client
            </Text>
            <Text noMargin variant="xs">
              {data.customerNotes}
            </Text>
          </Section>
        ) : null}

        <Section spacing="none">
          <PdfSignatureBlock
            variant="double"
            signers={[
              { date: data.date, label: "Signature du client" },
              {
                date: data.date,
                label: "Signature du technicien",
                name: data.technician,
              },
            ]}
            style={styles.signature}
          />
          <View style={styles.checkboxRow}>
            <View style={styles.checkbox} />
            <Text noMargin variant="xs">
              Le client approuve les travaux et les montants ci-dessus
            </Text>
          </View>
        </Section>

        <PageFooter
          leftText={data.warrantyInfo}
          rightText="Page 1 sur 1"
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const WorkOrderDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: WorkOrderData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <WorkOrderContent data={data} />
  </PdfcnThemeProvider>
);
