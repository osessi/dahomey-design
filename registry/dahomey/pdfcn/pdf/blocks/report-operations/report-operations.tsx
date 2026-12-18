/**
 * Rapport des opérations, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReportTemplateFrame } from "./report-layout";
import type { ReportTemplateProps } from "./report-layout";
import type { BaseReportData } from "./report.types";

const sampleOperationsData: BaseReportData = {
  author: "Direction des opérations",
  generatedAt: "23 février 2026",
  highlights: [
    "Les délais s'améliorent après le rééquilibrage des équipes et du tri des incidents.",
    "Le stock a grossi en semaine 4 avec l'afflux de tickets lié à la mise en production.",
    "Le plan de résorption des incidents a son budget et son sponsor.",
  ],
  period: "février 2026",
  rows: [
    {
      label: "Support niveau 1",
      owner: "A. Bello",
      progress: 91,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "Support niveau 2",
      owner: "K. Mensah",
      progress: 85,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "File des incidents",
      owner: "N. Houngbo",
      progress: 66,
      risk: "Élevé",
      status: "À risque",
    },
    {
      label: "Déploiement de l'automatisation",
      owner: "F. Adjovi",
      progress: 77,
      risk: "Moyen",
      status: "Dans les temps",
    },
  ],
  series: [
    { label: "W1", value: 69 },
    { label: "W2", value: 71 },
    { label: "W3", value: 73 },
    { label: "W4", value: 74 },
    { label: "W5", value: 75 },
    { label: "W6", value: 76 },
    { label: "W7", value: 78 },
    { label: "W8", value: 79 },
    { label: "W9", value: 78 },
    { label: "W10", value: 80 },
    { label: "W11", value: 81 },
    { label: "W12", value: 83 },
  ],
  subtitle: "Volume traité, respect des délais et stock en attente",
  summary: [
    {
      label: "Tickets résolus",
      tone: "success",
      trend: "+9,8 % sur le mois",
      value: "1 284",
    },
    {
      label: "Délais tenus",
      tone: "success",
      trend: "+1,4 pt",
      value: "96,1 %",
    },
    { label: "En attente", tone: "warning", trend: "+6,0 %", value: "214" },
    { label: "Escalades", tone: "success", trend: "-18,5 %", value: "17" },
  ],
  title: "Rapport mensuel des opérations",
};

export const OperationsReportDocument = ({
  theme,
  data = sampleOperationsData,
}: ReportTemplateProps) => (
  <ReportTemplateFrame
    theme={theme}
    data={data}
    titlePrefix="Rapport des opérations"
    statusLabel="Opérations : à surveiller"
    statusTone="warning"
    graphVariant="horizontal-bar"
    graphTitle="Volume par semaine"
    graphSubtitle="Répartition des tickets résolus"
    graphLegend="none"
    graphShowValues
    graphColors={["#2563EB"]}
    graphData={[
      { label: "Incidents", value: 66 },
      { label: "Automatisation", value: 77 },
      { label: "Support niveau 2", value: 85 },
      { label: "Support niveau 1", value: 91 },
    ]}
  />
);
