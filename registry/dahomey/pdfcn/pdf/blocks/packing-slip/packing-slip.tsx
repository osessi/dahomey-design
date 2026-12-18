/**
 * Bon de livraison, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { KeyValue } from "../../key-value/key-value";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PdfImage } from "../../pdf-image/pdf-image";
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

import type { PackingSlipProps, PackingSlipSender } from "./packing-slip.types";

// Sample data — replace with your own props or data source
const sampleData: PackingSlipProps = {
  accentColor: "#059669",
  companyName: "Boutique Lagune",
  customerService: "service@boutique-lagune.example",
  items: [
    {
      name: "Jarre en terre cuite",
      qtyOrdered: 2,
      qtyPacked: 2,
      sku: "JTC-001",
      unitPrice: 49.99,
    },
    {
      name: "Tabouret sculpté",
      qtyOrdered: 1,
      qtyPacked: 1,
      sku: "TBS-010",
      unitPrice: 29.99,
    },
    {
      name: "Panier tressé",
      qtyOrdered: 3,
      qtyPacked: 2,
      sku: "PNT-204",
      unitPrice: 9.5,
    },
  ],
  orderDate: "10 sept. 2026",
  orderNumber: "CMD-2026-0891",
  poNumber: "BC-4471",
  returnsPolicy: "Retours acceptés sous 30 jours dans l'emballage d'origine.",
  shipFrom: {
    address: "Zone industrielle, lot 100",
    city: "Cotonou",
    name: "Entrepôt Atlantique Fret",
    state: "Littoral",
    zip: "98101",
  },
  shipTo: {
    address: "45 rue des Flamboyants",
    city: "Porto-Novo",
    name: "Aïcha Bello",
    phone: "+229 01 97 01 42",
    state: "Ouémé",
    zip: "97201",
  },
  shipping: {
    carrier: "Atlantique Fret",
    estimatedDelivery: "15 sept. 2026",
    method: "Route",
    trackingNumber: "AF-2026-0891-BJ",
  },
  thankYouMessage: "Merci pour votre commande.",
  totalPackages: 1,
  totalWeight: "3,2 kg",
};

const formatAddress = (a: PackingSlipSender & { country?: string }) =>
  `${a.address}, ${a.city}, ${a.state} ${a.zip}${a.country ? `, ${a.country}` : ""}`;

const PackingSlipContent = ({ data }: { data: PackingSlipProps }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    columnHeading: {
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
  });

  const totalPacked = data.items.reduce((sum, item) => sum + item.qtyPacked, 0);
  const totalOrdered = data.items.reduce(
    (sum, item) => sum + item.qtyOrdered,
    0
  );

  const summaryItems = [
    { key: "Articles emballés", value: `${totalPacked} sur ${totalOrdered}` },
    ...(data.totalPackages === undefined
      ? []
      : [{ key: "Colis", value: `${data.totalPackages}` }]),
    ...(data.totalWeight
      ? [{ key: "Poids total", value: data.totalWeight }]
      : []),
  ];

  return (
    <Document title={`Bon de livraison ${data.orderNumber}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="logo-left"
          logo={
            data.companyLogo ? (
              <PdfImage src={data.companyLogo} style={{ margin: 0 }} />
            ) : undefined
          }
          title="BON DE LIVRAISON"
          subtitle={data.companyName}
          rightText={data.orderNumber}
          rightSubText={`Commande du ${data.orderDate}`}
          style={{ marginBottom: 0 }}
        />
        <Section noWrap style={{ flexDirection: "row" }}>
          <View style={{ flex: 1, paddingRight: 15 }}>
            <Text
              style={styles.columnHeading}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Livrer à
            </Text>
            <Text noMargin variant="xs">
              {data.shipTo.name}
            </Text>
            <Text noMargin variant="xs">
              {formatAddress(data.shipTo)}
            </Text>
            {data.shipTo.phone && (
              <Text noMargin variant="xs">
                {data.shipTo.phone}
              </Text>
            )}
          </View>
          <View style={{ flex: 1, paddingRight: 15 }}>
            <Text
              style={styles.columnHeading}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Expéditeur
            </Text>
            <Text noMargin variant="xs">
              {data.shipFrom.name}
            </Text>
            <Text noMargin variant="xs">
              {formatAddress(data.shipFrom)}
            </Text>
          </View>
          <View style={{ flex: 1, paddingRight: 15 }}>
            <Text
              style={styles.columnHeading}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Commande
            </Text>
            <Text noMargin variant="xs">
              {data.orderNumber}
            </Text>
            {data.poNumber && (
              <Text noMargin variant="xs">
                {`Bon de commande : ${data.poNumber}`}
              </Text>
            )}
          </View>
        </Section>
        <Table variant="grid" zebraStripe>
          <TableHeader>
            <TableRow header>
              <TableCell>Article</TableCell>
              <TableCell align="center">Réf.</TableCell>
              <TableCell align="center">Emballé</TableCell>
              <TableCell align="center">Commandé</TableCell>
              <TableCell align="right">Prix unitaire</TableCell>
              <TableCell align="right">Total</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.items.map((item) => (
              <TableRow key={item.sku}>
                <TableCell>{item.name}</TableCell>
                <TableCell align="center">{item.sku}</TableCell>
                <TableCell align="center">{`${item.qtyPacked}`}</TableCell>
                <TableCell align="center">{`${item.qtyOrdered}`}</TableCell>
                <TableCell align="right">{`${item.unitPrice.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
                <TableCell align="right">{`${(item.qtyPacked * item.unitPrice).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Section noWrap style={{ flexDirection: "row", marginTop: 16 }}>
          <View style={{ flex: 1, paddingRight: 15 }}>
            <Text
              style={styles.columnHeading}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Expédition
            </Text>
            <Text noMargin variant="xs">
              {`${data.shipping.carrier} — ${data.shipping.method}`}
            </Text>
            <Text noMargin variant="xs">
              {`Suivi : ${data.shipping.trackingNumber}`}
            </Text>
            {data.shipping.estimatedDelivery && (
              <Text noMargin variant="xs">
                {`Livraison prévue : ${data.shipping.estimatedDelivery}`}
              </Text>
            )}
          </View>
          <View style={{ marginLeft: "auto", width: 220 }}>
            <KeyValue
              size="sm"
              dividerThickness={1}
              items={summaryItems}
              divided
            />
          </View>
        </Section>
        {(data.thankYouMessage || data.returnsPolicy) && (
          <Section
            spacing="sm"
            variant="highlight"
            accentColor={data.accentColor}
          >
            {data.thankYouMessage && (
              <Text variant="sm" weight="medium" noMargin>
                {data.thankYouMessage}
              </Text>
            )}
            {data.returnsPolicy && (
              <Text variant="xs" color="mutedForeground" noMargin>
                {data.returnsPolicy}
              </Text>
            )}
          </Section>
        )}
        <PageFooter
          leftText={data.customerService ?? data.companyName}
          rightText="Page 1 sur 1"
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const PackingSlipDocument = ({
  theme,
  data,
  ...props
}: {
  theme?: PdfcnTheme;
  data?: PackingSlipProps;
} & Partial<PackingSlipProps>) => (
  <PdfcnThemeProvider theme={theme}>
    <PackingSlipContent data={{ ...sampleData, ...data, ...props }} />
  </PdfcnThemeProvider>
);
