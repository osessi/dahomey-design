/**
 * Éditeur riche (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

export interface RichTextEditorLabels {
  boldControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  clearFormattingControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  blockquoteControlLabel: string;
  hrControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  highlightControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  tasksControlLabel: string;
  tasksSinkLabel: string;
  tasksLiftLabel: string;
  sourceCodeControlLabel: string;
  // link editor
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorExternalLink: string;
  linkEditorInternalLink: string;
  linkEditorSave: string;
}

export const DEFAULT_LABELS: RichTextEditorLabels = {
  alignCenterControlLabel: "Centrer",
  alignJustifyControlLabel: "Justifier",
  alignLeftControlLabel: "Aligner à gauche",
  alignRightControlLabel: "Aligner à droite",
  blockquoteControlLabel: "Citation",
  boldControlLabel: "Gras",
  bulletListControlLabel: "Liste à puces",
  clearFormattingControlLabel: "Effacer la mise en forme",
  codeBlockControlLabel: "Bloc de code",
  codeControlLabel: "Code",
  h1ControlLabel: "Titre 1",
  h2ControlLabel: "Titre 2",
  h3ControlLabel: "Titre 3",
  h4ControlLabel: "Titre 4",
  h5ControlLabel: "Titre 5",
  h6ControlLabel: "Titre 6",
  highlightControlLabel: "Surligner",
  hrControlLabel: "Filet horizontal",
  italicControlLabel: "Italique",
  linkControlLabel: "Lien",
  linkEditorExternalLink: "Ouvrir dans un nouvel onglet",
  linkEditorInputLabel: "Adresse du lien",
  linkEditorInputPlaceholder: "https://example.com",
  linkEditorInternalLink: "Ouvrir dans le même onglet",
  linkEditorSave: "Enregistrer",
  orderedListControlLabel: "Liste numérotée",
  redoControlLabel: "Rétablir",
  sourceCodeControlLabel: "Code source",
  strikeControlLabel: "Barré",
  subscriptControlLabel: "Indice",
  superscriptControlLabel: "Exposant",
  tasksControlLabel: "Liste de tâches",
  tasksLiftLabel: "Monter la tâche d'un niveau",
  tasksSinkLabel: "Descendre la tâche d'un niveau",
  underlineControlLabel: "Souligné",
  undoControlLabel: "Annuler",
  unlinkControlLabel: "Retirer le lien",
};
