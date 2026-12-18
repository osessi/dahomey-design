/**
 * Rapport de sécurité, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReportTemplateFrame } from "./report-layout";
import type { ReportTemplateProps } from "./report-layout";
import type { BaseReportData } from "./report.types";

const sampleSecurityData: BaseReportData = {
  author: "Équipe sécurité",
  generatedAt: "23 février 2026",
  highlights: [
    "Les failles critiques reculent grâce aux fenêtres de correctifs obligatoires.",
    "La rotation des secrets reste le chantier le plus risqué et manque de bras.",
    "Un test d'intrusion externe validera les correctifs au prochain sprint.",
  ],
  period: "Sprint 05, 2026",
  rows: [
    {
      label: "Renforcement des accès",
      owner: "A. Bello",
      progress: 87,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "Rotation des secrets",
      owner: "K. Mensah",
      progress: 58,
      risk: "Élevé",
      status: "À risque",
    },
    {
      label: "Analyse des dépendances",
      owner: "N. Houngbo",
      progress: 81,
      risk: "Moyen",
      status: "Dans les temps",
    },
    {
      label: "Règles du pare-feu applicatif",
      owner: "F. Adjovi",
      progress: 76,
      risk: "Faible",
      status: "Dans les temps",
    },
  ],
  series: [
    { label: "W1", value: 61 },
    { label: "W2", value: 63 },
    { label: "W3", value: 64 },
    { label: "W4", value: 66 },
    { label: "W5", value: 67 },
    { label: "W6", value: 68 },
    { label: "W7", value: 69 },
    { label: "W8", value: 71 },
    { label: "W9", value: 72 },
    { label: "W10", value: 74 },
    { label: "W11", value: 76 },
    { label: "W12", value: 78 },
  ],
  subtitle: "Failles, maturité des contrôles et suivi des correctifs",
  summary: [
    {
      label: "Failles critiques",
      tone: "success",
      trend: "-3 depuis le dernier sprint",
      value: "2",
    },
    { label: "Correctifs dans les délais", tone: "success", trend: "+5,3 pts", value: "92,0 %" },
    { label: "Constats ouverts", tone: "warning", trend: "+4", value: "41" },
    { label: "Score des contrôles", tone: "info", trend: "+2 pts", value: "84/100" },
  ],
  title: "Rapport de sécurité",
};

export const SecurityReportDocument = ({
  theme,
  data = sampleSecurityData,
}: ReportTemplateProps) => (
  <ReportTemplateFrame
    theme={theme}
    data={data}
    titlePrefix="Rapport de sécurité"
    statusLabel="Sécurité : action requise"
    statusTone="destructive"
    graphVariant="donut"
    graphTitle="Répartition des risques ouverts"
    graphSubtitle="Part des risques élevés, moyens et faibles"
    graphLegend="right"
    graphShowValues
    graphColors={["#DC2626", "#F59E0B", "#16A34A", "#0EA5E9"]}
    graphData={[
      { label: "Risque élevé", value: 14 },
      { label: "Risque moyen", value: 17 },
      { label: "Risque faible", value: 8 },
      { label: "Info", value: 4 },
    ]}
  />
);
