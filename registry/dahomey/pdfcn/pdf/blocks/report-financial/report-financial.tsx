/**
 * Rapport financier trimestriel, from pdfcn (https://pdfcn.dev).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReportTemplateFrame } from "./report-layout";
import type { ReportTemplateProps } from "./report-layout";
import type { BaseReportData } from "./report.types";

const sampleFinancialData: BaseReportData = {
  author: "Direction financière",
  generatedAt: "23 février 2026",
  highlights: [
    "Le chiffre d'affaires accélère depuis la campagne grands comptes.",
    "La marge brute progresse grâce à la renégociation des coûts d'hébergement.",
    "Deux impayés demandent un suivi de la direction.",
  ],
  period: "Q1 2026",
  rows: [
    {
      label: "Ventes grands comptes",
      owner: "A. Bello",
      progress: 88,
      risk: "Faible",
      status: "Dans les temps",
    },
    {
      label: "Ventes PME",
      owner: "K. Mensah",
      progress: 79,
      risk: "Moyen",
      status: "Dans les temps",
    },
    {
      label: "Recouvrement",
      owner: "N. Houngbo",
      progress: 63,
      risk: "Élevé",
      status: "À risque",
    },
    {
      label: "Maîtrise des coûts",
      owner: "F. Adjovi",
      progress: 82,
      risk: "Faible",
      status: "Dans les temps",
    },
  ],
  series: [
    { label: "W1", value: 72 },
    { label: "W2", value: 74 },
    { label: "W3", value: 76 },
    { label: "W4", value: 77 },
    { label: "W5", value: 79 },
    { label: "W6", value: 80 },
    { label: "W7", value: 81 },
    { label: "W8", value: 83 },
    { label: "W9", value: 82 },
    { label: "W10", value: 84 },
    { label: "W11", value: 86 },
    { label: "W12", value: 88 },
  ],
  subtitle: "Chiffre d'affaires, marge et maîtrise des dépenses",
  summary: [
    { label: "Chiffre d'affaires", tone: "success", trend: "+14,2 % sur le trimestre", value: "2,48 M€" },
    {
      label: "Marge brute",
      tone: "success",
      trend: "+2,1 pts",
      value: "61,8 %",
    },
    { label: "Charges", tone: "success", trend: "-3,4 % sur le trimestre", value: "0,93 M€" },
    { label: "Trésorerie", tone: "info", trend: "Stable", value: "22 mois" },
  ],
  title: "Rapport financier trimestriel",
};

export const FinancialReportDocument = ({
  theme,
  data = sampleFinancialData,
}: ReportTemplateProps) => (
  <ReportTemplateFrame
    theme={theme}
    data={data}
    titlePrefix="Rapport financier"
    statusLabel="Finances : saines"
    statusTone="success"
    graphVariant="line"
    graphTitle="Trajectoire du chiffre d'affaires"
    graphSubtitle="Indice trimestriel pondéré"
    graphLegend="none"
    graphColors={["#0F172A"]}
  />
);
