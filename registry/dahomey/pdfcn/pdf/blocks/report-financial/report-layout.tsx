/**
 * Rapport financier trimestriel, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Badge } from "../../badge/badge";
import { DataTable } from "../../data-table/data-table";
import { PdfGraph } from "../../graph/graph";
import { KeyValue } from "../../key-value/key-value";
import { PdfList } from "../../list/list";
import { PageFooter } from "../../page-footer/page-footer";
import { PageHeader } from "../../page-header/page-header";
import { PageNumber } from "../../page-number/page-number";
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

import type { BaseReportData } from "./report.types";

export interface ReportTemplateProps {
  theme?: PdfcnTheme;
  data?: BaseReportData;
}

type ReportGraphVariant =
  | "bar"
  | "horizontal-bar"
  | "line"
  | "area"
  | "pie"
  | "donut";

interface ReportLayoutProps {
  data: BaseReportData;
  titlePrefix: string;
  statusLabel: string;
  statusTone: "success" | "warning" | "destructive" | "info";
  graphVariant: ReportGraphVariant;
  graphTitle: string;
  graphSubtitle: string;
  graphLegend?: "bottom" | "right" | "none";
  graphShowValues?: boolean;
  graphColors?: string[];
  graphData?: { label: string; value: number }[];
}

const toneColor = (
  theme: PdfcnTheme,
  tone: "success" | "warning" | "destructive" | "info"
) => {
  if (tone === "success") {
    return theme.colors.success;
  }
  if (tone === "warning") {
    return theme.colors.warning;
  }
  if (tone === "destructive") {
    return theme.colors.destructive;
  }
  return theme.colors.info;
};

export const ReportLayout = ({
  data,
  titlePrefix,
  statusLabel,
  statusTone,
  graphVariant,
  graphTitle,
  graphSubtitle,
  graphLegend = "none",
  graphShowValues = false,
  graphColors,
  graphData,
}: ReportLayoutProps) => {
  const theme = usePdfcnTheme();
  const accent = toneColor(theme, statusTone);
  const deliveryOffset: Record<ReportGraphVariant, number> = {
    area: 0,
    bar: 31,
    donut: 65,
    "horizontal-bar": -2,
    line: -31,
    pie: 0,
  };
  const graphHeight: Record<ReportGraphVariant, number> = {
    area: 191,
    bar: 184,
    donut: 193,
    "horizontal-bar": 163,
    line: 195,
    pie: 191,
  };
  const graphOffset: Record<ReportGraphVariant, number> = {
    area: 0,
    bar: 0,
    donut: 0,
    "horizontal-bar": 0,
    line: 0,
    pie: 0,
  };
  const styles = StyleSheet.create({
    col: {
      flex: 1,
    },
    graphShell: {
      backgroundColor: theme.colors.background,
      borderColor: theme.colors.border,
      borderRadius: theme.primitives.borderRadius.md,
      borderStyle: "solid",
      borderWidth: 1,
      padding: 12,
    },
    metricCard: {
      backgroundColor: theme.colors.background,
      borderColor: theme.colors.border,
      borderRadius: theme.primitives.borderRadius.md,
      borderStyle: "solid",
      borderWidth: 1,
      padding: 8,
      width: "48.6%",
    },
    metricLabel: {
      color: theme.colors.mutedForeground,
      fontSize: 8,
      letterSpacing: 0.5,
      marginBottom: 2,
      textTransform: "uppercase",
    },
    metricTrend: {
      color: theme.colors.mutedForeground,
      fontSize: 9,
    },
    metricValue: {
      color: theme.colors.foreground,
      fontSize: 14,
      fontWeight: theme.primitives.fontWeights.bold,
      marginBottom: 2,
    },
    metricsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    page: {
      backgroundColor: theme.colors.background,
      boxSizing: "border-box",
      minHeight: 841,
      paddingBottom: theme.spacing.page.marginBottom,
      paddingLeft: theme.spacing.page.marginLeft,
      paddingRight: theme.spacing.page.marginRight,
      paddingTop: theme.spacing.page.marginTop,
      position: "relative",
    },
    pageBreak: {
      breakAfter: "page",
    },
    toolbar: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    twoColumn: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: 10,
    },
  });

  return (
    <Document title={`${titlePrefix} ${data.period}`}>
      <Page size="A4" style={[styles.page, styles.pageBreak]}>
        <PageHeader
          variant="two-column"
          title={data.title}
          subtitle={`${titlePrefix} · ${data.subtitle}`}
          rightText={data.period}
          rightSubText={`Édité le ${data.generatedAt}`}
          marginBottom={14}
        />

        <View style={styles.toolbar}>
          <Badge label={statusLabel} variant={statusTone} size="sm" />
          <Text variant="xs" color="mutedForeground" noMargin>
            Auteur : {data.author}
          </Text>
        </View>

        <Section variant="card" padding="md" noWrap>
          <Text variant="sm" transform="uppercase" color="mutedForeground">
            Synthèse
          </Text>
          <View style={styles.metricsGrid}>
            {data.summary.map((metric) => (
              <View
                key={metric.label}
                style={[
                  styles.metricCard,
                  {
                    borderLeftColor: metric.tone
                      ? toneColor(theme, metric.tone)
                      : accent,
                    borderLeftWidth: 3,
                  },
                ]}
              >
                <Text style={styles.metricLabel} noMargin>
                  {metric.label}
                </Text>
                <Text style={styles.metricValue} noMargin>
                  {metric.value}
                </Text>
                {metric.trend ? (
                  <Badge
                    label={metric.trend}
                    size="sm"
                    variant={metric.tone ?? "info"}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </Section>

        <PageFooter
          variant="three-column"
          leftText="Confidentiel · usage interne"
          centerText="Document généré automatiquement"
          rightText={<PageNumber size="xs" />}
          sticky
          pagePadding={theme.spacing.page.marginLeft}
        />
      </Page>

      <Page size="A4" style={[styles.page, styles.pageBreak]}>
        <Section
          padding="md"
          noWrap
          style={
            graphVariant === "horizontal-bar" ? { marginTop: -6 } : undefined
          }
        >
          <Text variant="sm" transform="uppercase" color="mutedForeground">
            Tendance
          </Text>
          <View
            style={[
              styles.graphShell,
              {
                marginTop: graphVariant === "horizontal-bar" ? 34 : 0,
                position: "relative",
                top: graphOffset[graphVariant],
              },
            ]}
          >
            <PdfGraph
              variant={graphVariant}
              data={graphData ?? data.series}
              title={graphTitle}
              subtitle={graphSubtitle}
              yLabel={undefined}
              xLabel={undefined}
              showGrid={graphVariant !== "pie" && graphVariant !== "donut"}
              showValues={graphShowValues}
              smooth={graphVariant === "line" || graphVariant === "area"}
              legend={graphLegend}
              height={graphHeight[graphVariant]}
              colors={graphColors}
              fullWidth
              containerPadding={12}
              wrapperPadding={12}
              style={{ marginBottom: 0 }}
            />
          </View>
        </Section>

        <Section
          padding="md"
          style={{
            position: "relative",
            top: deliveryOffset[graphVariant],
          }}
        >
          <Text variant="sm" transform="uppercase" color="mutedForeground">
            Suivi des chantiers
          </Text>
          <DataTable
            variant="compact"
            size="compact"
            stripe
            columns={[
              { header: "Chantier", key: "label" },
              { header: "Responsable", key: "owner" },
              { align: "center", header: "Statut", key: "status" },
              {
                align: "right",
                header: "Avancement",
                key: "progress",
                render: (value) => `${String(value)}%`,
              },
              { align: "right", header: "Risque", key: "risk" },
            ]}
            data={data.rows}
            footer={{
              label: "Totaux",
              owner: "-",
              progress: Math.round(
                data.rows.reduce((sum, row) => sum + row.progress, 0) /
                  Math.max(data.rows.length, 1)
              ),
              risk: "-",
              status: "-",
            }}
          />
        </Section>

        <PageFooter
          variant="three-column"
          leftText="Confidentiel · usage interne"
          centerText="Document généré automatiquement"
          rightText={<PageNumber size="xs" />}
          sticky
          pagePadding={theme.spacing.page.marginLeft}
        />
      </Page>

      <Page size="A4" style={styles.page}>
        <Section padding="md" variant="card" noWrap>
          <Text variant="sm" transform="uppercase" color="mutedForeground">
            Faits marquants et risques
          </Text>
          <View style={styles.twoColumn}>
            <View style={styles.col}>
              <PdfList
                variant="checklist"
                items={data.highlights.map((item) => ({
                  checked: true,
                  text: item,
                }))}
                gap="sm"
              />
            </View>
            <View style={styles.col}>
              <KeyValue
                size="sm"
                divided
                items={[
                  {
                    key: "Risques ouverts",
                    value: `${data.rows.filter((r) => r.risk !== "Faible").length}`,
                  },
                  {
                    key: "Chantiers dans les temps",
                    value: `${data.rows.filter((r) => r.status === "Dans les temps").length}/${data.rows.length}`,
                  },
                  {
                    key: "Avancement moyen",
                    value: `${Math.round(
                      data.rows.reduce((sum, row) => sum + row.progress, 0) /
                        Math.max(data.rows.length, 1)
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        </Section>

        <PageFooter
          variant="three-column"
          leftText="Confidentiel · usage interne"
          centerText="Document généré automatiquement"
          rightText={<PageNumber size="xs" />}
          sticky
          pagePadding={theme.spacing.page.marginLeft}
        />
      </Page>
    </Document>
  );
};

export const ReportTemplateFrame = ({
  theme,
  data,
  titlePrefix,
  statusLabel,
  statusTone,
  graphVariant,
  graphTitle,
  graphSubtitle,
  graphLegend,
  graphShowValues,
  graphColors,
  graphData,
}: ReportTemplateProps & {
  titlePrefix: string;
  statusLabel: string;
  statusTone: "success" | "warning" | "destructive" | "info";
  graphVariant: ReportGraphVariant;
  graphTitle: string;
  graphSubtitle: string;
  graphLegend?: "bottom" | "right" | "none";
  graphShowValues?: boolean;
  graphColors?: string[];
  graphData?: { label: string; value: number }[];
}) => {
  if (!data) {
    return null;
  }

  return (
    <PdfcnThemeProvider theme={theme}>
      <ReportLayout
        data={data}
        titlePrefix={titlePrefix}
        statusLabel={statusLabel}
        statusTone={statusTone}
        graphVariant={graphVariant}
        graphTitle={graphTitle}
        graphSubtitle={graphSubtitle}
        graphLegend={graphLegend}
        graphShowValues={graphShowValues}
        graphColors={graphColors}
        graphData={graphData}
      />
    </PdfcnThemeProvider>
  );
};
