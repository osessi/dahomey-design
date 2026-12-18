/**
 * Fiche de séance, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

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
  Document,
  Page,
  StyleSheet,
  View,
} from "../../../lib/pdf-primitives";
import type { PdfcnTheme } from "../../../types/pdf-themes";

import type { LessonPlanProps } from "./lesson-plan.types";

// Sample data — replace with your own props or data source
const sampleData: LessonPlanProps = {
  accentColor: "#7c3aed",
  assessment: {
    formative: ["Question de sortie", "Observation pendant la pratique guidée"],
    summative: ["Interrogation de fin de chapitre"],
  },
  date: "15 septembre 2026",
  differentiation: [
    "Fiches d'équations pour les élèves visuels",
    "Calculatrice autorisée pour les élèves en difficulté",
    "Problèmes d'approfondissement pour les plus avancés",
  ],
  duration: "50 minutes",
  essentialQuestion:
    "Comment traduire une situation réelle par une équation du premier degré ?",
  gradeLevel: "4e",
  homework: "Exercices 11 à 20 de la fiche",
  lessonTitle: "Introduction aux équations du premier degré",
  materials: ["Papier millimétré", "Règles", "Calculatrice", "Feutres pour tableau blanc"],
  objectives: [
    "Définir une équation du premier degré",
    "Représenter une équation dans un repère",
    "Résoudre des équations simples",
  ],
  sequence: [
    {
      activity: "Mise en route",
      description: "Rappel : équations à une étape",
      notes: "5 exercices au tableau",
      time: "5 min",
    },
    {
      activity: "Introduction",
      description: "Définir l'équation, montrer des exemples",
      notes: "Partir de situations concrètes",
      time: "10 min",
    },
    {
      activity: "Pratique guidée",
      description: "Résoudre 3 exemples ensemble",
      notes: "Vérifier la compréhension",
      time: "15 min",
    },
    {
      activity: "Travail autonome",
      description: "Exercices 1 à 10 de la fiche",
      notes: "Passer dans les rangs",
      time: "15 min",
    },
    {
      activity: "Conclusion",
      description: "Question de sortie : résoudre une équation",
      notes: "Ramasser avant la sortie",
      time: "5 min",
    },
  ],
  standards: ["Programme 4e · Nombres et calculs", "Programme 4e · Algèbre"],
  subject: "Mathématiques",
  teacherName: "Mme Bello",
  topic: "Équations du premier degré",
};

const REFLECTION_LINE_KEYS = Array.from(
  { length: 8 },
  (_, line) => `reflection-line-${line}`
);

const COLUMN_WIDTHS = { activity: 104, notes: 140, time: 56 };

const LessonPlanContent = ({ data }: { data: LessonPlanProps }) => {
  const theme = usePdfcnTheme();
  const rule = {
    borderBottomColor: theme.colors.border,
    borderBottomStyle: "solid",
    borderBottomWidth: 1,
  };

  const styles = StyleSheet.create({
    block: {
      marginBottom: 16,
    },
    colHalf: {
      flex: 2,
      paddingRight: 20,
    },
    colQuarter: {
      flex: 1,
      paddingRight: 10,
    },
    infoRow: {
      ...rule,
      flexDirection: "row",
      marginBottom: 16,
      paddingBottom: 12,
    },
    intro: {
      marginBottom: 3,
    },
    label: {
      fontSize: 9,
      fontWeight: "bold",
      marginBottom: 4,
    },
    listMarker: {
      width: 12,
    },
    listRow: {
      flexDirection: "row",
      marginBottom: 3,
    },
    listText: {
      flex: 1,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      padding: theme.spacing.page.marginTop,
      paddingBottom: theme.spacing.page.marginBottom,
      position: "relative",
    },
    reflectionLine: {
      ...rule,
      height: 24,
    },
    row: {
      flexDirection: "row",
    },
  });

  const renderLabel = (label: string) => (
    <Text
      style={styles.label}
      color="mutedForeground"
      transform="uppercase"
      noMargin
    >
      {label}
    </Text>
  );

  const renderList = (items: string[] = [], numbered = false) =>
    items.length > 0 ? (
      items.map((item, index) => (
        <View key={item} style={styles.listRow}>
          <View style={styles.listMarker}>
            <Text variant="xs" color="mutedForeground" noMargin>
              {numbered ? `${index + 1}.` : "•"}
            </Text>
          </View>
          <View style={styles.listText}>
            <Text variant="xs" noMargin>
              {item}
            </Text>
          </View>
        </View>
      ))
    ) : (
      <Text variant="xs" color="mutedForeground" noMargin>
        —
      </Text>
    );

  const info = [
    { label: "Matière", value: data.subject },
    { label: "Classe", value: data.gradeLevel },
    { label: "Enseignant", value: data.teacherName },
    { label: "Durée", value: data.duration },
  ];

  const footerText = `${data.subject} · ${data.gradeLevel} · ${data.lessonTitle}`;

  return (
    <Document title={`Fiche de séance · ${data.lessonTitle}`}>
      <Page size="A4" style={styles.page}>
        <PageHeader
          variant="simple"
          title={data.lessonTitle}
          subtitle={data.topic ? `Fiche de séance · ${data.topic}` : "Fiche de séance"}
          rightText={data.date}
          marginBottom={16}
        />

        <View style={styles.infoRow}>
          {info.map((item) => (
            <View key={item.label} style={styles.colQuarter}>
              {renderLabel(item.label)}
              <Text variant="xs" weight="medium" noMargin>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        {data.essentialQuestion ? (
          <Section
            variant="highlight"
            accentColor={data.accentColor}
            spacing="none"
            padding="sm"
            style={styles.block}
          >
            {renderLabel("Question centrale")}
            <Text variant="sm" weight="medium" noMargin>
              {data.essentialQuestion}
            </Text>
          </Section>
        ) : null}

        <View style={{ ...styles.row, ...styles.block }}>
          <View style={styles.colHalf}>
            {renderLabel("Objectifs")}
            <Text
              variant="xs"
              color="mutedForeground"
              style={styles.intro}
              noMargin
            >
              À la fin de la séance, l'élève sait :
            </Text>
            {renderList(data.objectives, true)}
          </View>
          {data.standards?.length ? (
            <View style={styles.colQuarter}>
              {renderLabel("Repères du programme")}
              {renderList(data.standards)}
            </View>
          ) : null}
          <View style={styles.colQuarter}>
            {renderLabel("Matériel")}
            {renderList(data.materials)}
          </View>
        </View>

        <View>
          {renderLabel("Déroulé")}
          <Table variant="grid" zebraStripe>
            <TableHeader>
              <TableRow header>
                <TableCell width={COLUMN_WIDTHS.time}>Durée</TableCell>
                <TableCell width={COLUMN_WIDTHS.activity}>Activité</TableCell>
                <TableCell>Description</TableCell>
                <TableCell width={COLUMN_WIDTHS.notes}>Notes</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sequence.map((item) => (
                <TableRow key={`${item.time}-${item.activity}`}>
                  <TableCell width={COLUMN_WIDTHS.time}>{item.time}</TableCell>
                  <TableCell width={COLUMN_WIDTHS.activity}>
                    {item.activity}
                  </TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell width={COLUMN_WIDTHS.notes}>
                    {item.notes ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </View>

        <PageFooter
          leftText={footerText}
          rightText="Page 1 sur 2"
          sticky
          pagePadding={25}
        />
      </Page>

      <Page size="A4" style={styles.page}>
        {data.differentiation?.length ? (
          <View style={styles.block}>
            {renderLabel("Différenciation")}
            {renderList(data.differentiation)}
          </View>
        ) : null}

        <View style={{ ...styles.row, ...styles.block }}>
          <View style={styles.colHalf}>
            {renderLabel("Évaluation formative")}
            {renderList(data.assessment.formative)}
          </View>
          <View style={styles.colHalf}>
            {renderLabel("Évaluation sommative")}
            {renderList(data.assessment.summative)}
          </View>
        </View>

        {data.homework ? (
          <View style={styles.block}>
            {renderLabel("Devoirs")}
            <Text variant="xs" noMargin>
              {data.homework}
            </Text>
          </View>
        ) : null}

        <View>
          {renderLabel("Bilan de l'enseignant")}
          {data.reflection ? (
            <Text variant="xs" noMargin>
              {data.reflection}
            </Text>
          ) : null}
          {REFLECTION_LINE_KEYS.map((key) => (
            <View key={key} style={styles.reflectionLine} />
          ))}
        </View>

        <PageFooter
          leftText={footerText}
          rightText="Page 2 sur 2"
          sticky
          pagePadding={25}
        />
      </Page>
    </Document>
  );
};

export const LessonPlanDocument = ({
  theme,
  data,
  ...props
}: {
  theme?: PdfcnTheme;
  data?: LessonPlanProps;
} & Partial<LessonPlanProps>) => (
  <PdfcnThemeProvider theme={theme}>
    <LessonPlanContent data={{ ...sampleData, ...data, ...props }} />
  </PdfcnThemeProvider>
);
