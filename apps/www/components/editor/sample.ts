/* Sample documents, data and decks for the editor demos. */
import type { DocNode } from "@/registry/dahomey/ui/editor/editor-core";
import type { MentionItem } from "@/registry/dahomey/ui/editor/rich-editor";
import { createSlide, type Slide } from "@/registry/dahomey/ui/editor/slide-editor";
import type { TemplateCollection, TemplateField } from "@/registry/dahomey/ui/editor/template-editor";

const p = (...content: DocNode[]): DocNode => ({ type: "paragraph", content });
const txt = (text: string, ...marks: string[]): DocNode => ({ type: "text", text, ...(marks.length ? { marks: marks.map((type) => ({ type })) } : {}) });
const h = (level: number, text: string): DocNode => ({ type: "heading", attrs: { level }, content: [txt(text)] });
const li = (...content: DocNode[]): DocNode => ({ type: "listItem", content: [p(...content)] });
const cell = (type: "tableHeader" | "tableCell", text: string): DocNode => ({ type, content: [p(txt(text))] });
const v = (path: string): DocNode => ({ type: "templateVariable", attrs: { path } });

export const MENTIONS: MentionItem[] = [
  { id: "awa", label: "Awa Hounsou", hint: "Design" },
  { id: "koffi", label: "Koffi Mensah", hint: "Produit" },
  { id: "nadia", label: "Nadia Diallo", hint: "Ingénierie" },
  { id: "yao", label: "Yao Agbodjan", hint: "Ventes" },
  { id: "ines", label: "Inès Adjovi", hint: "Support" },
];

export const RICH_DOC: DocNode = {
  type: "doc",
  content: [
    h(1, "Notes de lancement"),
    p(
      txt("Tape "),
      txt("/", "code"),
      txt(" en début de ligne pour choisir un bloc, "),
      txt("@", "code"),
      txt(" pour mentionner quelqu'un, et sélectionne un mot pour le mettre en "),
      txt("gras", "bold"),
      txt(", en "),
      txt("italique", "italic"),
      txt(" ou en faire un lien."),
    ),
    h(2, "Avant la mise en ligne"),
    {
      type: "bulletList",
      content: [li(txt("Relire les textes en français et en anglais")), li(txt("Vérifier le contraste en clair et en sombre")), li({ type: "mention", attrs: { id: "nadia", label: "Nadia Diallo" } }, txt(" valide les tests de bout en bout"))],
    },
    h(2, "Qui fait quoi"),
    {
      type: "table",
      content: [
        { type: "tableRow", content: [cell("tableHeader", "Sujet"), cell("tableHeader", "Responsable"), cell("tableHeader", "Échéance")] },
        { type: "tableRow", content: [cell("tableCell", "Textes"), cell("tableCell", "Koffi"), cell("tableCell", "Lundi")] },
        { type: "tableRow", content: [cell("tableCell", "Accessibilité"), cell("tableCell", "Awa"), cell("tableCell", "Mardi")] },
      ],
    },
    { type: "blockquote", content: [p(txt("Clique dans le tableau : une barre apparaît au-dessus pour ajouter une ligne ou une colonne, fusionner des cellules ou basculer l'en-tête."))] },
  ],
};

/* -------------------------------------------------------------- template */

export const TEMPLATE_FIELDS: TemplateField[] = [
  { path: "client.firstName", label: "Prénom", group: "Client" },
  { path: "client.lastName", label: "Nom", group: "Client" },
  { path: "client.company", label: "Société", group: "Client" },
  { path: "client.vat", label: "N° de TVA", group: "Client" },
  { path: "quote.number", label: "N° du devis", group: "Devis" },
  { path: "quote.date", label: "Date", group: "Devis" },
  { path: "quote.total", label: "Total", group: "Devis" },
  { path: "quote.validity", label: "Validité (jours)", group: "Devis" },
  { path: "sender.name", label: "Signataire", group: "Émetteur" },
];

export const TEMPLATE_COLLECTIONS: TemplateCollection[] = [
  {
    path: "quote.lines",
    label: "Lignes du devis",
    alias: "line",
    fields: [
      { key: "label", label: "Libellé" },
      { key: "quantity", label: "Quantité" },
      { key: "amount", label: "Montant" },
    ],
  },
];

export const TEMPLATE_DOC: DocNode = {
  type: "doc",
  content: [
    h(1, "Devis"),
    p(txt("Devis n° "), v("quote.number"), txt(" du "), v("quote.date")),
    p(txt("Bonjour "), v("client.firstName"), txt(",")),
    { type: "conditionalBlock", attrs: { path: "client.company", op: "filled", value: "" }, content: [p(txt("Ce devis est établi au nom de "), v("client.company"), txt(", n° de TVA "), v("client.vat"), txt("."))] },
    p(txt("Voici le détail de notre proposition :")),
    { type: "loopBlock", attrs: { path: "quote.lines", alias: "line" }, content: [p(v("@number"), txt(". "), v("line.label"), txt(" × "), v("line.quantity"), txt(" : "), v("line.amount"))] },
    p(txt("Total : ", "bold"), { ...v("quote.total"), marks: [{ type: "bold" }] }),
    { type: "conditionalBlock", attrs: { path: "quote.validity", op: "gt", value: "30" }, content: [p(txt("Cette offre reste valable "), v("quote.validity"), txt(" jours, au-delà du délai habituel."))] },
    { type: "pageBreak" },
    h(2, "Conditions"),
    p(txt("Acompte de 30 % à la signature, solde à la livraison. Bien à vous,")),
    p(v("sender.name")),
  ],
};

export const TEMPLATE_DATA = {
  client: { firstName: "Awa", lastName: "Hounsou", company: "Atelier Hounsou", vat: "FR 40 123 456 789" },
  quote: {
    number: "D-2026-118",
    date: "14 décembre 2026",
    total: "4 380,00 €",
    validity: 45,
    lines: [
      { label: "Atelier de cadrage", quantity: 1, amount: "1 200,00 €" },
      { label: "Maquettes des écrans", quantity: 6, amount: "2 280,00 €" },
      { label: "Revue d'accessibilité", quantity: 1, amount: "900,00 €" },
    ],
  },
  sender: { name: "" },
};

/* ---------------------------------------------------------------- slides */

/** The demo deck: one slide of each layout, in reading order. */
export function sampleDeck(): Slide[] {
  return ["cover", "section", "bullets", "metrics", "comparison", "timeline", "table", "quote", "closing"].map(createSlide);
}
