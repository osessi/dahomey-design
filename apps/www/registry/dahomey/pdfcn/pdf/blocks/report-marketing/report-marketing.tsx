/**
 * Rapport marketing, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReportTemplateFrame } from "./report-layout";
import type { ReportTemplateProps } from "./report-layout";
import type { BaseReportData } from "./report.types";

const sampleMarketingData: BaseReportData = {
  author: "Équipe croissance",
  generatedAt: "23 février 2026",
  highlights: [
    "Le mix de canaux réduit le coût d'acquisition sans dégrader les contacts.",
    "Les e-mails de suivi ont un souci de délivrabilité, en cours d'analyse.",
    "Le parrainage apporte des contacts plus qualifiés, à moindre coût.",
  ],
  period: "Campagne 2026-02",
  rows: [
    {
      label: "Référencement",
      owner: "A. Bello",
      progress: 84,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "Annonces payantes",
      owner: "K. Mensah",
      progress: 80,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "E-mails de suivi",
      owner: "N. Houngbo",
      progress: 64,
      risk: "Moyen",
      status: "À risque",
    },
    {
      label: "Parrainage partenaires",
      owner: "F. Adjovi",
      progress: 75,
      risk: "Moyen",
      status: "Dans les temps",
    },
  ],
  series: [
    { label: "W1", value: 55 },
    { label: "W2", value: 57 },
    { label: "W3", value: 59 },
    { label: "W4", value: 60 },
    { label: "W5", value: 62 },
    { label: "W6", value: 63 },
    { label: "W7", value: 65 },
    { label: "W8", value: 67 },
    { label: "W9", value: 66 },
    { label: "W10", value: 68 },
    { label: "W11", value: 70 },
    { label: "W12", value: 72 },
  ],
  subtitle: "Contacts, conversion et performance des canaux",
  summary: [
    { label: "Contacts qualifiés", tone: "success", trend: "+22,1 % sur le cycle", value: "3 940" },
    { label: "Coût d'acquisition", tone: "success", trend: "-7,4 %", value: "118 €" },
    { label: "Taux de gain", tone: "info", trend: "+1,1 pt", value: "28,6 %" },
    { label: "Risque d'attrition", tone: "warning", trend: "+0,8 pt", value: "6,2 %" },
  ],
  title: "Rapport croissance et marketing",
};

export const MarketingReportDocument = ({
  theme,
  data = sampleMarketingData,
}: ReportTemplateProps) => (
  <ReportTemplateFrame
    theme={theme}
    data={data}
    titlePrefix="Rapport de croissance"
    statusLabel="Croissance : forte"
    statusTone="success"
    graphVariant="bar"
    graphTitle="Contacts par semaine"
    graphSubtitle="Évolution de la demande créée"
    graphLegend="none"
    graphShowValues
    graphColors={["#0EA5E9"]}
  />
);
