/**
 * Chèque cadeau, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PdfImage } from "../../pdf-image/pdf-image";
import { Section } from "../../section/section";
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

import type { GiftCertificateData } from "./gift-certificate.types";

// Sample data — replace with your own props or data source
const sampleData: GiftCertificateData = {
  accentColor: "#000000",
  amount: 50,
  certificateCode: "AL-CAD-2026-00891",
  companyLogo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='none' stroke='%2318181b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 5q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 12q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 19q2.5 2 5 0t5 0 5 0 5 0'/%3E%3C/svg%3E",
  companyName: "Atelier Lagune",
  currency: "€",
  expiryDate: "31 mars 2027",
  message: "Joyeux anniversaire ! Un café vous attend.",
  recipientName: "Aïcha",
  redemptionInstructions: "À présenter dans tous les ateliers Atelier Lagune.",
  senderName: "Maman et Papa",
  terms: "Non échangeable contre espèces, non remboursable, une utilisation par visite.",
};

const GiftCertificateContent = ({ data }: { data: GiftCertificateData }) => {
  const theme = usePdfcnTheme();
  const accentColor = data.accentColor || "#000000";
  const currencySymbol = data.currency === "USD" ? "$" : data.currency || "$";

  const styles = StyleSheet.create({
    amount: {
      color: accentColor,
      fontSize: 36,
      fontWeight: "bold",
    },
    amountContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.muted,
      borderColor: accentColor,
      borderRadius: theme.primitives.borderRadius.md,
      borderStyle: "solid",
      borderWidth: 2,
      marginBottom: 10,
      marginTop: 10,
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    code: {
      color: theme.colors.foreground,
      fontFamily: "Courier",
      fontSize: 13,
      fontWeight: "bold",
      letterSpacing: 1.2,
    },
    codeBox: {
      alignItems: "center",
      backgroundColor: theme.colors.background,
      borderColor: theme.colors.border,
      borderRadius: theme.primitives.borderRadius.sm,
      borderStyle: "solid",
      borderWidth: 1,
      marginBottom: 8,
      marginTop: 8,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    decorativeBorder: {
      borderColor: accentColor,
      borderRadius: theme.primitives.borderRadius.lg,
      borderStyle: "solid",
      borderWidth: 3,
      padding: 16,
      position: "relative",
    },
    fieldLabel: {
      color: theme.colors.mutedForeground,
      fontSize: 9,
      fontWeight: "bold",
      letterSpacing: 1,
      marginBottom: 4,
      textTransform: "uppercase",
    },
    fieldValue: {
      color: theme.colors.foreground,
      fontSize: 14,
      fontWeight: 500,
    },
    header: {
      alignItems: "center",
      marginBottom: 8,
    },
    innerBorder: {
      borderColor: accentColor,
      borderRadius: theme.primitives.borderRadius.md,
      borderStyle: "dashed",
      borderWidth: 1,
      padding: 18,
    },
    instructionsBox: {
      marginTop: 8,
    },
    logo: {
      height: 28,
      marginBottom: 6,
      width: 28,
    },
    messageBox: {
      backgroundColor: theme.colors.muted,
      borderRadius: theme.primitives.borderRadius.sm,
      marginBottom: 8,
      marginTop: 8,
      padding: 10,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 595,
      padding: 24,
      paddingBottom: 24,
      position: "relative",
    },
    termsText: {
      color: theme.colors.mutedForeground,
      fontSize: 8,
      lineHeight: 1.4,
      textAlign: "center",
    },
    title: {
      color: accentColor,
      fontSize: 22,
      fontWeight: "bold",
      letterSpacing: 2,
      textAlign: "center",
      textTransform: "uppercase",
    },
  });

  return (
    <Document title={`Chèque cadeau ${data.certificateCode}`}>
      <Page size={{ height: 595, width: 841 }} style={styles.page}>
        <View style={styles.decorativeBorder}>
          <View style={styles.innerBorder}>
            <Section noWrap style={styles.header}>
              {data.companyLogo && (
                <PdfImage
                  src={data.companyLogo ?? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 24 24' fill='none' stroke='%2318181b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 5q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 12q2.5 2 5 0t5 0 5 0 5 0'/%3E%3Cpath d='M2 19q2.5 2 5 0t5 0 5 0 5 0'/%3E%3C/svg%3E"}
                  style={styles.logo}
                />
              )}
              <Text style={styles.title} noMargin>
                Chèque cadeau
              </Text>
              {data.companyName && (
                <Text
                  style={{
                    color: theme.colors.foreground,
                    fontSize: 13,
                    fontWeight: 500,
                    marginTop: 4,
                    textAlign: "center",
                  }}
                  noMargin
                >
                  {data.companyName}
                </Text>
              )}
            </Section>

            <Section noWrap style={styles.amountContainer}>
              <Text style={styles.amount} noMargin>
                {data.amount.toFixed(2).replace(".", ",")} {currencySymbol}
              </Text>
            </Section>

            <Section
              noWrap
              style={{
                flexDirection: "row",
                gap: 28,
                marginBottom: 8,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel} noMargin>
                  Pour
                </Text>
                <Text style={styles.fieldValue} noMargin>
                  {data.recipientName}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel} noMargin>
                  De la part de
                </Text>
                <Text style={styles.fieldValue} noMargin>
                  {data.senderName}
                </Text>
              </View>
            </Section>

            {data.message && (
              <Section noWrap style={styles.messageBox}>
                <Text
                  style={{
                    color: theme.colors.foreground,
                    fontSize: 10,
                    fontStyle: "italic",
                    lineHeight: 1.4,
                    textAlign: "center",
                  }}
                  noMargin
                >
                  "{data.message}"
                </Text>
              </Section>
            )}

            <Section noWrap style={styles.codeBox}>
              <Text style={styles.fieldLabel} noMargin>
                Code du chèque
              </Text>
              <Text style={styles.code} noMargin>
                {data.certificateCode}
              </Text>
            </Section>

            <Section
              noWrap
              style={{
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text style={styles.fieldLabel} noMargin>
                Valable jusqu'au
              </Text>
              <Text
                style={{
                  color: accentColor,
                  fontSize: 12,
                  fontWeight: "bold",
                }}
                noMargin
              >
                {data.expiryDate}
              </Text>
            </Section>

            {data.redemptionInstructions && (
              <Section noWrap style={styles.instructionsBox}>
                <Text
                  style={{
                    color: theme.colors.foreground,
                    fontSize: 9,
                    lineHeight: 1.3,
                    textAlign: "center",
                  }}
                  noMargin
                >
                  {data.redemptionInstructions}
                </Text>
              </Section>
            )}

            {data.terms && (
              <Section
                noWrap
                style={{
                  marginTop: 10,
                }}
              >
                <Text style={styles.termsText} noMargin>
                  {data.terms}
                </Text>
              </Section>
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export const GiftCertificateDocument = ({
  theme,
  data = sampleData,
}: {
  theme?: PdfcnTheme;
  data?: GiftCertificateData;
}) => (
  <PdfcnThemeProvider theme={theme}>
    <GiftCertificateContent data={data} />
  </PdfcnThemeProvider>
);
