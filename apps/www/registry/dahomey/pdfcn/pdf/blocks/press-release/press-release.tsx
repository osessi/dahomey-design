/**
 * Communiqué de presse, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PdfImage } from "../../pdf-image/pdf-image";
import { Section } from "../../section/section";
import { Text } from "../../text/text";
import {
  PdfcnThemeProvider,
  usePdfcnTheme,
} from "../../theme-provider";
import {
  Document,
  Page,
  StyleSheet,
} from "../../../lib/pdf-primitives";
import type { PdfcnTheme } from "../../../types/pdf-themes";

import type { PressReleaseProps } from "./press-release.types";

// Sample data — replace with your own props or data source
const sampleData: PressReleaseProps = {
  accentColor: "#1e40af",
  address: "Boulevard de la Marina, Cotonou",
  body: [
    "Atelier Lagune annonce aujourd'hui la sortie de Feuillet, une bibliothèque libre de composants React pour produire des documents PDF professionnels.",
    "Feuillet s'installe comme n'importe quel composant : une commande suffit pour ajouter des documents prêts à imprimer à un projet.",
  ],
  boilerplate:
    "Atelier Lagune conçoit des outils pour les équipes de développement et publie des logiciels libres.",
  companyName: "Atelier Lagune",
  date: "10 septembre 2026",
  dateline: { city: "Cotonou", state: "Bénin" },
  headline: "Atelier Lagune lance Feuillet, des documents PDF écrits en composants",
  mediaContact: {
    email: "presse@atelier-lagune.example",
    name: "Service presse",
    phone: "+229 01 97 45 67",
  },
  quotes: [
    {
      author: "Aïcha Bello",
      text: "Produire un PDF était inutilement pénible. Aujourd'hui, c'est aussi simple qu'écrire un composant.",
      title: "Directrice technique, Atelier Lagune",
    },
  ],
  socialLinks: [
    { platform: "Site", url: "https://atelier-lagune.example" },
    { platform: "X", url: "https://social.example/atelierlagune" },
  ],
  subheadline:
    "Une bibliothèque libre pour produire des PDF professionnels sans effort",
};

const PressReleaseContent = ({ data }: { data: PressReleaseProps }) => {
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

  return (
    <Document title={`Communiqué de presse · ${data.companyName}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="logo-left"
          logo={
            data.companyLogo ? (
              <PdfImage src={data.companyLogo} style={{ margin: 0 }} />
            ) : undefined
          }
          title={data.companyName}
          rightText={data.date}
          style={{ marginBottom: 0 }}
        />
        <Section spacing="none">
          <Text
            variant="xs"
            weight="bold"
            transform="uppercase"
            color={data.accentColor ?? "mutedForeground"}
            noMargin
          >
            Pour diffusion immédiate
          </Text>
          <Text variant="2xl" weight="bold" noMargin>
            {data.headline}
          </Text>
          {data.subheadline && (
            <Text variant="lg" color="mutedForeground" noMargin>
              {data.subheadline}
            </Text>
          )}
        </Section>
        <Section spacing="none">
          <Text variant="sm" weight="semibold" transform="uppercase" noMargin>
            {`${data.dateline.city}, ${data.dateline.state} — ${data.date}`}
          </Text>
          {data.body.map((paragraph) => (
            <Text key={paragraph.slice(0, 24)} variant="sm">
              {paragraph}
            </Text>
          ))}
        </Section>
        {data.quotes?.map((quote) => (
          <Section
            key={quote.author}
            spacing="sm"
            variant="callout"
            accentColor={data.accentColor}
          >
            <Text variant="base" italic noMargin>
              {`“${quote.text}”`}
            </Text>
            <Text variant="xs" color="mutedForeground" noMargin>
              {`— ${quote.author}, ${quote.title}`}
            </Text>
          </Section>
        ))}
        <Section spacing="sm">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            {`À propos de ${data.companyName}`}
          </Text>
          <Text variant="sm" noMargin>
            {data.boilerplate}
          </Text>
        </Section>
        <Section spacing="none">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Contact presse
          </Text>
          <Text noMargin variant="xs">
            {data.mediaContact.name}
          </Text>
          <Text noMargin variant="xs">
            {data.mediaContact.email}
          </Text>
          <Text noMargin variant="xs">
            {data.mediaContact.phone}
          </Text>
          {data.mediaContact.website && (
            <Text noMargin variant="xs">
              {data.mediaContact.website}
            </Text>
          )}
        </Section>
        <Text align="center" variant="sm" weight="medium" noMargin>
          ###
        </Text>
        <PageFooter
          leftText={data.address ?? data.companyName}
          rightText={
            data.socialLinks?.length
              ? data.socialLinks.map((link) => link.platform).join(" · ")
              : undefined
          }
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const PressReleaseDocument = ({
  theme,
  data,
  ...props
}: {
  theme?: PdfcnTheme;
  data?: PressReleaseProps;
} & Partial<PressReleaseProps>) => (
  <PdfcnThemeProvider theme={theme}>
    <PressReleaseContent data={{ ...sampleData, ...data, ...props }} />
  </PdfcnThemeProvider>
);
