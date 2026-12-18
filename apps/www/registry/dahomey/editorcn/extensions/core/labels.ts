/**
 * editorcn, extensions/core/labels.ts, from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface ExtensionLabels {
  addColumn: string;
  addColumnLeft: string;
  addColumnRight: string;
  addRow: string;
  addRowAbove: string;
  addRowBelow: string;
  alignCenter: string;
  alignLeft: string;
  alignRight: string;
  apply: string;
  callout: string;
  calloutDanger: string;
  calloutInfo: string;
  calloutNote: string;
  calloutTip: string;
  calloutType: string;
  calloutWarning: string;
  cancel: string;
  caption: string;
  captionPlaceholder: string;
  code: string;
  codeActions: string;
  columnActions: string;
  columns: string;
  copied: string;
  copy: string;
  copyCode: string;
  copyMarkdown: string;
  copySource: string;
  deleteColumn: string;
  deleteDiagram: string;
  deleteImage: string;
  deleteRow: string;
  deleteTable: string;
  diagram: string;
  diagramError: string;
  diagramLayout: string;
  diagramLine: string;
  diagramLines: string;
  diagramSource: string;
  duplicate: string;
  editDiagram: string;
  emptyDiagram: string;
  embedImage: string;
  embedImageHint: string;
  embedLink: string;
  emoji: string;
  exportMarkdown: string;
  formatCode: string;
  fullWidth: string;
  headerRow: string;
  image: string;
  imageOptions: string;
  imagePlaceholder: string;
  imageUrlPlaceholder: string;
  importMarkdown: string;
  insertTable: string;
  invalidImageUrl: string;
  language: string;
  languages: string;
  layoutCode: string;
  layoutPreview: string;
  layoutSplit: string;
  markdown: string;
  mergeCells: string;
  noResults: string;
  removeCallout: string;
  renderingDiagram: string;
  resetCalloutIcon: string;
  rowActions: string;
  rows: string;
  searchActions: string;
  searchLanguages: string;
  splitCell: string;
  tableActions: string;
  toApply: string;
  toCancel: string;
  upload: string;
  uploadImageHint: string;
  wrapCode: string;
}

export type ExtensionLabelKey = keyof ExtensionLabels;

export const DEFAULT_EXTENSION_LABELS: ExtensionLabels = {
  addColumn: "Ajouter une colonne",
  addColumnLeft: "Insérer une colonne à gauche",
  addColumnRight: "Insérer une colonne à droite",
  addRow: "Ajouter une ligne",
  addRowAbove: "Insérer une ligne au-dessus",
  addRowBelow: "Insérer une ligne en dessous",
  alignCenter: "Centrer",
  alignLeft: "Aligner à gauche",
  alignRight: "Aligner à droite",
  apply: "Appliquer",
  callout: "Encadré",
  calloutDanger: "Danger",
  calloutInfo: "Info",
  calloutNote: "Note",
  calloutTip: "Astuce",
  calloutType: "Changer le type d'encadré",
  calloutWarning: "Attention",
  cancel: "Annuler",
  caption: "Légende",
  captionPlaceholder: "Écrire une légende…",
  code: "Code",
  codeActions: "Plus",
  columnActions: "Actions de colonne",
  columns: "Colonnes",
  copied: "Copié",
  copy: "Copier",
  copyCode: "Copier le code",
  copyMarkdown: "Copier en Markdown",
  copySource: "Copier la source",
  deleteColumn: "Supprimer la colonne",
  deleteDiagram: "Supprimer",
  deleteImage: "Supprimer l'image",
  deleteRow: "Supprimer la ligne",
  deleteTable: "Supprimer le tableau",
  diagram: "Diagram",
  diagramError: "Failed to render diagram",
  diagramLayout: "Layout",
  diagramLine: "line",
  diagramLines: "lines",
  diagramSource: "Mermaid source",
  duplicate: "Dupliquer",
  editDiagram: "Modifier",
  embedImage: "Intégrer une image",
  embedImageHint: "Toute image du web convient",
  embedLink: "Intégrer un lien",
  emoji: "Emoji",
  emptyDiagram: "Empty diagram",
  exportMarkdown: "Exporter en Markdown",
  formatCode: "Formater le code",
  fullWidth: "Pleine largeur",
  headerRow: "Ligne d'en-tête",
  image: "Image",
  imageOptions: "Options de l'image",
  imagePlaceholder: "Ajouter une image",
  imageUrlPlaceholder: "Collez le lien de l'image…",
  importMarkdown: "Importer du Markdown",
  insertTable: "Insérer un tableau",
  invalidImageUrl: "Saisissez une adresse valide",
  language: "Langage",
  languages: "Langages",
  layoutCode: "Code",
  layoutPreview: "Aperçu",
  layoutSplit: "Côte à côte",
  markdown: "Markdown",
  mergeCells: "Fusionner les cellules",
  noResults: "Aucun résultat",
  removeCallout: "Retirer l'encadré",
  renderingDiagram: "Rendering diagram...",
  resetCalloutIcon: "Icône par défaut",
  rowActions: "Actions de ligne",
  rows: "Lignes",
  searchActions: "Chercher une action",
  searchLanguages: "Chercher un langage",
  splitCell: "Scinder la cellule",
  tableActions: "Actions du tableau",
  toApply: "pour appliquer",
  toCancel: "pour annuler",
  upload: "Téléverser",
  uploadImageHint: "Glissez-déposez ou cliquez pour téléverser",
  wrapCode: "Retour à la ligne",
};
