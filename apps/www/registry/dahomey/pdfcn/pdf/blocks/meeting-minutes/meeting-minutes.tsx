/**
 * Compte rendu de réunion, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from "../../badge/badge";
import { PdfList } from "../../list/list";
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

import type {
  MeetingMinutesActionStatus,
  MeetingMinutesProps,
} from "./meeting-minutes.types";

// Sample data — replace with your own props or data source
const sampleData: MeetingMinutesProps = {
  absent: [{ name: "Nadia Houngbo", role: "Responsable qualité" }],
  accentColor: "#0891b2",
  actionItems: [
    {
      dueDate: "19 sept. 2026",
      owner: "Koffi Mensah",
      status: "En cours",
      task: "Rédiger la note d'intégration du moteur PDF",
    },
    {
      dueDate: "22 sept. 2026",
      owner: "Fifamè Adjovi",
      status: "À faire",
      task: "Maquettes de la page communauté",
    },
    {
      dueDate: "26 sept. 2026",
      owner: "Aïcha Bello",
      status: "Terminé",
      task: "Diffuser le bilan du T2 aux parties prenantes",
    },
  ],
  agenda: [
    "Bilan du T2",
    "Priorités du T3",
    "Répartition des équipes",
    "Calendrier et jalons",
  ],
  attendees: [
    { name: "Aïcha Bello", role: "Responsable produit" },
    { name: "Koffi Mensah", role: "Responsable technique" },
    { name: "Fifamè Adjovi", role: "Responsable design" },
  ],
  date: "12 septembre 2026",
  decisions: [
    {
      decision: "Adopter un second moteur de rendu PDF",
      number: 1,
      rationale: "Meilleure prise en charge du JSX",
    },
    {
      decision: "Deux développeurs à plein temps sur le module PDF",
      number: 2,
    },
  ],
  discussions: [
    {
      notes: [
        "4 fonctionnalités livrées sur 5 prévues",
        "Satisfaction client en hausse de 12 %",
      ],
      speaker: "Aïcha Bello",
      topic: "Bilan du T2",
    },
    {
      notes: [
        "Le module de génération PDF passe en priorité",
        "Page communauté prévue fin T3",
      ],
      speaker: "Koffi Mensah",
      topic: "Priorités du T3",
    },
  ],
  distributionList: ["equipe-produit@lagune.example", "tech@lagune.example"],
  guests: ["Mariam Traoré (conseillère)"],
  location: "Salle B et visioconférence",
  meetingTitle: "Revue de la feuille de route du T3",
  nextMeeting: {
    agenda: ["Revoir les actions", "Présentation de la note d'intégration"],
    date: "19 septembre 2026",
    time: "14:00",
  },
  organizer: "Aïcha Bello",
  preparedBy: "Aïcha Bello",
  time: "14:00 - 15:30",
};

const STATUS_VARIANT: Record<
  MeetingMinutesActionStatus,
  "success" | "info" | "default"
> = {
  "Terminé": "success",
  "En cours": "info",
  "À faire": "default",
};

const formatAttendee = (a: { name: string; role?: string }) =>
  `${a.name}${a.role ? ` — ${a.role}` : ""}`;

const MeetingMinutesContent = ({ data }: { data: MeetingMinutesProps }) => {
  const theme = usePdfcnTheme();

  const styles = StyleSheet.create({
    columnHeading: {
      fontSize: 9,
      fontWeight: "bold",
      marginBottom: 2,
    },
    discussionTopic: {
      marginBottom: theme.primitives.spacing[2],
    },
    listItem: {
      marginBottom: theme.primitives.spacing[1],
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

  const attendeeColumns = [
    { heading: "Présents", names: data.attendees.map(formatAttendee) },
    ...(data.absent?.length
      ? [{ heading: "Absents", names: data.absent.map(formatAttendee) }]
      : []),
    ...(data.guests?.length ? [{ heading: "Invités", names: data.guests }] : []),
  ];

  return (
    <Document title={`Compte rendu · ${data.meetingTitle}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="simple"
          title={data.meetingTitle}
          subtitle={`${data.location} · organisé par ${data.organizer}`}
          rightText={data.date}
          rightSubText={data.time}
          style={{ marginBottom: 0 }}
        />
        <Section spacing="sm" style={{ flexDirection: "row" }}>
          {attendeeColumns.map((column) => (
            <View key={column.heading} style={{ flex: 1, paddingRight: 15 }}>
              <Text
                style={styles.columnHeading}
                color="mutedForeground"
                transform="uppercase"
                noMargin
              >
                {column.heading}
              </Text>
              {column.names.map((name) => (
                <Text key={name} noMargin variant="xs">
                  {name}
                </Text>
              ))}
            </View>
          ))}
        </Section>
        <Section spacing="sm">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Ordre du jour
          </Text>
          {data.agenda.map((item, index) => (
            <Text key={item} style={styles.listItem} variant="sm" noMargin>
              {`${index + 1}. ${item}`}
            </Text>
          ))}
        </Section>
        <Section spacing="sm">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Échanges
          </Text>
          {data.discussions.map((discussion) => (
            <View key={discussion.topic} style={styles.discussionTopic}>
              <Text variant="sm" weight="semibold" noMargin>
                {discussion.topic}
              </Text>
              {discussion.speaker && (
                <Text variant="xs" color="mutedForeground" noMargin>
                  {`— ${discussion.speaker}`}
                </Text>
              )}
              <PdfList
                variant="bullet"
                gap="xs"
                items={discussion.notes.map((text) => ({ text }))}
              />
            </View>
          ))}
        </Section>
        <PageFooter
          leftText={`Rédigé par ${data.preparedBy}`}
          rightText={
            data.distributionList?.length
              ? `Diffusion : ${data.distributionList.join(", ")}`
              : undefined
          }
          sticky
          pagePadding={25}
        />
      </Page>
      <Page size="A4" style={styles.page}>
        <Section spacing="sm">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Décisions
          </Text>
          {data.decisions.map((d) => (
            <View key={d.number} style={styles.discussionTopic}>
              <Text variant="sm" weight="semibold" noMargin>
                {`${d.number}. ${d.decision}`}
              </Text>
              {d.rationale && (
                <Text variant="xs" color="mutedForeground" noMargin>
                  {d.rationale}
                </Text>
              )}
            </View>
          ))}
        </Section>
        <Section spacing="sm">
          <Text
            style={styles.columnHeading}
            color="mutedForeground"
            transform="uppercase"
            noMargin
          >
            Actions
          </Text>
          <Table variant="grid" zebraStripe>
            <TableHeader>
              <TableRow header>
                <TableCell>Tâche</TableCell>
                <TableCell align="center">Responsable</TableCell>
                <TableCell align="center">Échéance</TableCell>
                <TableCell align="center">Statut</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.actionItems.map((item) => (
                <TableRow key={item.task}>
                  <TableCell>{item.task}</TableCell>
                  <TableCell align="center">{item.owner}</TableCell>
                  <TableCell align="center">{item.dueDate}</TableCell>
                  <TableCell align="center">
                    <Badge
                      variant={STATUS_VARIANT[item.status]}
                      size="sm"
                      label={item.status}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
        {data.nextMeeting && (
          <Section
            spacing="sm"
            variant="highlight"
            accentColor={data.accentColor}
          >
            <Text
              style={styles.columnHeading}
              color="mutedForeground"
              transform="uppercase"
              noMargin
            >
              Prochaine réunion
            </Text>
            <Text variant="sm" weight="medium" noMargin>
              {`${data.nextMeeting.date} · ${data.nextMeeting.time}`}
            </Text>
            {data.nextMeeting.agenda && (
              <PdfList
                variant="bullet"
                gap="xs"
                items={data.nextMeeting.agenda.map((text) => ({ text }))}
              />
            )}
          </Section>
        )}
        <PageFooter
          leftText={`Rédigé par ${data.preparedBy}`}
          rightText={
            data.distributionList?.length
              ? `Diffusion : ${data.distributionList.join(", ")}`
              : undefined
          }
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const MeetingMinutesDocument = ({
  theme,
  data,
  ...props
}: {
  theme?: PdfcnTheme;
  data?: MeetingMinutesProps;
} & Partial<MeetingMinutesProps>) => (
  <PdfcnThemeProvider theme={theme}>
    <MeetingMinutesContent data={{ ...sampleData, ...data, ...props }} />
  </PdfcnThemeProvider>
);
