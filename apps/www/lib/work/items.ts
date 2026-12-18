/*
 * The work family (« Kanban et finance »): one entry per registry item of registry-work.json,
 * with its French copy, its API and its keyboard notes. items.test.ts checks this list against
 * the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type WorkSection = "projets" | "factures" | "paiements" | "montants";

export const WORK_SECTIONS: { id: WorkSection; label: string }[] = [
  { id: "projets", label: "Projets et tickets" },
  { id: "factures", label: "Factures" },
  { id: "paiements", label: "Banque et paiement" },
  { id: "montants", label: "Montants" },
];

export type WorkItem = {
  slug: string;
  section: WorkSection;
  title: string;
  lead: string;
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes, des montants et des dates." };
const LABELS: ItemProp = { prop: "labels", type: "Partial<…Labels>", text: "Remplace tout ou partie des textes." };

export const WORK_ITEMS: WorkItem[] = [
  {
    slug: "kanban",
    section: "projets",
    title: "Kanban",
    lead: "Des colonnes et des cartes qu'on déplace à la souris, au doigt ou au clavier. Pendant le trajet, chaque colonne dit si elle prend la carte : « Déposer dans… », limite atteinte, ou refus par ta règle. Colonnes repliables, ajout rapide en pied de colonne.",
    installs: "@dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, @base-ui/react",
    usage: `import { Kanban, type KanbanCardData } from "@/components/dahomey/work/kanban"

const columns = [
  { id: "todo", title: "À faire", color: "var(--muted-foreground)" },
  { id: "doing", title: "En cours", color: "var(--brand-2)", limit: 3 },
  { id: "done", title: "Terminé", color: "var(--primary)" },
]

<Kanban<KanbanCardData>
  columns={columns}
  items={cards}
  onItemsChange={setCards}
  canMove={(card, to) => to !== "done" || Boolean(card.assignee) || "Assigne d'abord la carte"}
  onOpen={(card) => router.push(\`/cartes/\${card.id}\`)}
/>`,
    a11y: [
      "Chaque carte a une poignée : Espace la saisit, les flèches la déplacent d'une place ou d'une colonne, Espace la pose, Échap annule. Chaque étape est dite (colonne, position, refus et sa raison).",
      "Le menu « Déplacer vers » de chaque carte fait le même travail sans glisser, et ne propose que les colonnes qui acceptent la carte.",
      "Une colonne repliée garde son nom, son compte et prend toujours les cartes ; le bouton qui la déplie dit ce qu'il fera (aria-expanded).",
      "L'ajout rapide : Entrée ajoute et garde le champ ouvert pour la suivante, Échap ferme et rend le focus au bouton.",
      "Le glisser ne part jamais d'un champ ou d'un menu ; au doigt, il démarre après un court appui pour laisser défiler la page.",
    ],
    api: [
      { prop: "columns", type: "KanbanColumn[]", text: "id, title, color (une couleur ou variable CSS) et limit, le nombre de cartes au plus." },
      { prop: "items / defaultItems / onItemsChange", type: "T[]", text: "Les cartes { id, column, … } dans l'ordre du tableau, contrôlées ou non." },
      { prop: "renderCard", type: "(item) => ReactNode", text: "Le contenu d'une carte. Sans lui, la carte par défaut lit title, ref, tags, assignee, due et priority." },
      { prop: "canMove", type: "(item, to, from) => boolean | string", text: "Ta règle : true accepte, false ou une raison refuse. La raison s'affiche sur la colonne et se dit." },
      { prop: "onMove", type: "(item, column, index) => void", text: "Après chaque dépôt, pour enregistrer." },
      { prop: "onQuickAdd", type: "(column, title) => T | null", text: "Construit la carte d'un ajout rapide ; null refuse. Sans lui, une carte { id, column, title } est créée." },
      { prop: "onOpen", type: "(item) => void", text: "Ouvre une carte : son contenu devient un bouton." },
      { prop: "collapsed / defaultCollapsed / onCollapsedChange", type: "string[]", text: "Les colonnes repliées." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "issue-list",
    section: "projets",
    title: "Liste de tickets",
    lead: "Les tickets groupés par état, priorité ou responsable. On replie un groupe, on change l'état, la priorité ou le responsable sur place depuis un menu, on ajoute un ticket au pied d'un groupe : il prend la valeur du groupe.",
    installs: "@base-ui/react",
    usage: `import { IssueList } from "@/components/dahomey/work/issue-list"

<IssueList
  statuses={[
    { id: "backlog", label: "En attente", kind: "backlog" },
    { id: "todo", label: "À faire", kind: "todo" },
    { id: "doing", label: "En cours", kind: "progress" },
    { id: "done", label: "Terminé", kind: "done" },
  ]}
  people={team}
  issues={issues}
  onIssuesChange={setIssues}
  onOpen={(issue) => openPanel(issue.id)}
/>`,
    a11y: [
      "Chaque groupe est une section titrée ; son titre est un bouton qui le replie (aria-expanded) avec le nombre de tickets.",
      "L'état, la priorité et le responsable sont des menus Base UI nommés avec le ticket et la valeur actuelle : flèches, Entrée, Échap, la valeur choisie porte la rosette.",
      "Flèches haut et bas passent d'un ticket au suivant, à travers les groupes.",
      "Chaque changement est dit (« Facture fournisseur passe à En cours »). Sur un conteneur étroit, les étiquettes et les dates s'effacent, jamais les contrôles.",
    ],
    api: [
      { prop: "statuses", type: "IssueStatus[]", text: "id, label et kind (backlog, todo, progress, review, done, cancelled), qui donne l'icône. color en option." },
      { prop: "people", type: "IssuePerson[]", text: "Les responsables possibles : id, name, avatar." },
      { prop: "issues / defaultIssues / onIssuesChange", type: "Issue[]", text: "{ id, ref, title, status, priority, assignee, due, labels }." },
      { prop: "grouping / defaultGrouping / onGroupingChange", type: "\"status\" | \"priority\" | \"assignee\"", default: "\"status\"", text: "Le regroupement." },
      { prop: "onOpen", type: "(issue) => void", text: "Ouvre un ticket : son titre devient un bouton." },
      { prop: "onCreate", type: "(draft) => Issue | null", text: "Construit le ticket d'un ajout rapide (numéro, enregistrement) ; null refuse." },
      { prop: "toolbar", type: "boolean", default: "true", text: "Le filtre et le choix du regroupement." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "invoice-editor",
    section: "factures",
    title: "Éditeur de facture",
    lead: "La facture se remplit là où elle se lit : émetteur, client, numéro et dates s'écrivent sur le document. Les lignes se réordonnent par leur poignée ; sous-total, remise, TVA par taux et total suivent chaque frappe. Devise, mode de TVA et remise au-dessus de la feuille.",
    installs: "@dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities, @number-flow/react, @base-ui/react (et amount, currency-input, embarqués)",
    usage: `import { InvoiceEditor, emptyInvoice } from "@/components/dahomey/work/invoice-editor"
import { InvoicePdfButton } from "@/components/dahomey/work/invoice-pdf"

const [invoice, setInvoice] = useState(() => emptyInvoice({ number: "F-2026-0042", currency: "EUR" }))

<InvoiceEditor
  value={invoice}
  onValueChange={setInvoice}
  vatRates={[20, 10, 5.5, 0]}
  actions={<InvoicePdfButton invoice={invoice} />}
/>`,
    a11y: [
      "Chaque champ du document a un nom : « Nom du client », « Prix unitaire HT, ligne 2 »… même quand il ressemble à du texte.",
      "Chaque ligne a une poignée : Espace la saisit, flèches haut et bas, Espace la pose ; le déplacement est dit. Le bouton de suppression nomme sa ligne.",
      "Les montants sont des entiers d'unités mineures (centimes, francs) : aucun arrondi flottant. Une remise est répartie entre les taux sans perdre un centime.",
      "Changer de devise convertit les prix à son unité (15,00 € devient 15 F CFA) et le dit.",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "Invoice", text: "La facture : number, issueDate, dueDate, currency, from, to, lines, vatMode, globalVatRate, discount, notes, terms, payment." },
      { prop: "emptyInvoice(overrides)", type: "fonction", text: "Une facture vide du jour, à compléter." },
      { prop: "currencies", type: "string[]", default: "[\"EUR\", \"XOF\", \"USD\"]", text: "Les devises proposées." },
      { prop: "vatRates", type: "number[]", default: "[20, 10, 5.5, 0]", text: "Les taux de TVA proposés, en pourcentage." },
      { prop: "logo", type: "ReactNode", text: "Ton logo, au-dessus de l'émetteur." },
      { prop: "actions", type: "ReactNode", text: "Les boutons à droite de la barre (PDF, envoi)." },
      { prop: "toolbar", type: "boolean", default: "true", text: "La barre des réglages." },
      { prop: "invoiceTotals(invoice)", type: "work-core", text: "Les totaux exacts, pour ton serveur : subtotal, discount, net, vat par taux, total." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "invoice-pdf",
    section: "factures",
    title: "Facture en PDF",
    lead: "Un vrai PDF A4, créé dans le navigateur : en-tête, client, lignes, totaux par taux, notes, mentions légales et numéros de page. Le moteur PDF ne se charge qu'au clic ; chaque texte est nettoyé avant d'être tracé.",
    installs: "@react-pdf/renderer, @base-ui/react",
    usage: `import { InvoicePdfButton, renderInvoicePdf } from "@/components/dahomey/work/invoice-pdf"

<InvoicePdfButton
  invoice={invoice}
  mentions={[
    "Atelier Ganvié SAS · SIREN 000 000 000 · TVA FR00 000000000",
    "Pénalités de retard : 3 fois le taux d'intérêt légal. Indemnité forfaitaire de recouvrement : 40 €.",
  ]}
/>

// Ou le fichier seul, pour l'envoyer :
const blob = await renderInvoicePdf(invoice, { locale: "fr" })`,
    a11y: [
      "Le bouton dit ce qu'il fait (« Création du PDF… ») et annonce « PDF prêt » ; il est occupé (aria-busy) pendant la création.",
      "Le PDF porte un titre, un auteur et sa langue : un lecteur d'écran l'annonce correctement.",
      "Les textes de la facture sont tracés comme du texte, sans caractères de contrôle ni d'inversion de sens ; rien ne devient lien ou pièce jointe. Le nom du fichier ne garde que lettres, chiffres et tirets.",
    ],
    api: [
      { prop: "invoice", type: "Invoice", text: "La même facture que l'éditeur." },
      { prop: "mentions", type: "string[]", text: "Les lignes légales en pied de page (identifiants, pénalités de retard)." },
      { prop: "accent", type: "string", default: "\"#16170f\"", text: "Une couleur hexadécimale pour le titre et le trait du total." },
      { prop: "font", type: "{ family, regular, bold }", text: "Embarque ta police (Helvetica par défaut couvre l'Europe de l'Ouest)." },
      { prop: "download / onRendered", type: "boolean / (blob) => void", text: "Télécharger, ou recevoir le fichier pour un aperçu ou un envoi." },
      { prop: "renderInvoicePdf / downloadInvoicePdf", type: "fonctions", text: "Le même travail sans bouton." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "transactions-table",
    section: "paiements",
    title: "Opérations bancaires",
    lead: "Les opérations d'un compte : recherche, entrées ou sorties, catégorie, tri par date ou montant, totaux de ce qui est affiché. Chaque catégorie est un menu ; une sélection se catégorise ou s'exporte en CSV d'un coup.",
    installs: "@number-flow/react, @base-ui/react (et amount, embarqué)",
    usage: `import { TransactionsTable } from "@/components/dahomey/work/transactions-table"

<TransactionsTable
  currency="XOF"
  categories={[
    { id: "ventes", label: "Ventes", color: "var(--brand-3)" },
    { id: "loyer", label: "Loyer", color: "var(--brand-2)" },
  ]}
  transactions={rows}
  onTransactionsChange={save}
/>`,
    a11y: [
      "Un vrai tableau : légende, en-têtes de colonnes, tri annoncé par aria-sort et dit à chaque changement.",
      "La case d'en-tête sélectionne ce qui est affiché et passe à l'état mixte quand une partie seulement l'est ; chaque case nomme son opération.",
      "Le montant entrant est dit avec son signe « + », jamais par la couleur seule. Les opérations en attente portent le mot « En attente ».",
      "L'export CSV neutralise toute cellule de texte qui commence par = + - @ ou une tabulation : un tableur ne l'exécute jamais. Les montants partent comme des nombres exacts.",
    ],
    api: [
      { prop: "categories", type: "TransactionCategory[]", text: "id, label et color." },
      { prop: "transactions / defaultTransactions / onTransactionsChange", type: "Transaction[]", text: "{ id, date, description, counterparty, amount (unités mineures, signé), category, status, receipt }." },
      { prop: "currency", type: "string", default: "\"EUR\"", text: "La devise du compte." },
      { prop: "onExport", type: "(rows) => void", text: "Remplace le téléchargement CSV." },
      { prop: "defaultSort", type: "{ by, dir }", default: "{ by: \"date\", dir: \"desc\" }", text: "Le tri de départ." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "payment-card",
    section: "paiements",
    title: "Carte de paiement",
    lead: "La carte se dessine pendant qu'on la saisit : réseau reconnu aux premiers chiffres, numéro groupé comme il est imprimé, carte retournée pour le code de sécurité. Numéro, expiration et code sont vérifiés et le problème est dit à côté du champ.",
    installs: "@base-ui/react",
    usage: `import { PaymentCardForm } from "@/components/dahomey/work/payment-card"

<PaymentCardForm
  amount={4900}
  currency="EUR"
  onSubmit={async ({ last4, issuer }) => {
    // Envoie les données à ton prestataire de paiement, jamais à ton serveur en clair.
  }}
/>`,
    a11y: [
      "La carte dessinée est décorative (aria-hidden) : tout ce qu'elle montre est dans les champs, chacun avec son libellé.",
      "Les champs utilisent l'autocomplétion des cartes du navigateur (cc-number, cc-name, cc-exp, cc-csc) et le pavé numérique sur mobile.",
      "Une erreur s'affiche après la sortie du champ, reliée par aria-describedby ; à l'envoi, le focus va au premier champ à corriger.",
      "Sous prefers-reduced-motion, la carte ne tourne pas : ses deux faces se remplacent en fondu.",
    ],
    api: [
      { prop: "PaymentCard", type: "composant", text: "La carte seule : number, name, expiry, cvc, focused." },
      { prop: "amount / currency", type: "number / string", text: "Le montant à payer en unités mineures : il s'écrit sur le bouton." },
      { prop: "onSubmit", type: "(details) => void | Promise", text: "Reçoit number, name, expiry, cvc, issuer et last4 une fois tout vérifié. Rien n'est gardé." },
      { prop: "preview", type: "boolean", default: "true", text: "Montre la carte à côté des champs." },
      { prop: "now", type: "Date", text: "La date de référence pour l'expiration." },
      LOCALE,
      LABELS,
    ],
  },
  {
    slug: "currency-input",
    section: "montants",
    title: "Saisie de montant",
    lead: "Un champ qui garde un entier d'unités mineures, jamais un flottant. Il lit « 1 234,56 » comme « 1,234.56 », montre le montant groupé pour la langue avec la devise à sa place, et peut proposer un menu de devises.",
    installs: "@base-ui/react",
    usage: `import { CurrencyInput } from "@/components/dahomey/work/currency-input"

const [price, setPrice] = useState<number | null>(150000) // 1 500,00 €

<CurrencyInput
  aria-label="Prix"
  value={price}
  onValueChange={setPrice}
  currency={currency}
  currencies={["EUR", "XOF", "USD"]}
  onCurrencyChange={setCurrency}
  min={0}
  name="price"
/>`,
    a11y: [
      "Un champ texte au pavé décimal (inputMode decimal) : le lecteur d'écran lit le montant tel qu'il s'affiche.",
      "Flèche haut et bas ajoutent ou retirent une unité, Maj en ajoute dix ; Entrée valide, Échap revient à la valeur gardée.",
      "Hors des bornes, le champ passe en aria-invalid et dit pourquoi (« Au moins 0,00 € »).",
      "Le symbole est décoratif ; avec plusieurs devises, c'est un menu nommé « Devise : EUR ».",
    ],
    api: [
      { prop: "value / defaultValue / onValueChange", type: "number | null", text: "Le montant en unités mineures (12345 = 123,45 € en EUR)." },
      { prop: "currency / currencies / onCurrencyChange", type: "string / string[]", text: "La devise, et un menu pour en changer." },
      { prop: "min / max / step", type: "number", text: "Bornes et pas des flèches, en unités mineures." },
      { prop: "variant", type: "\"field\" | \"inline\"", default: "\"field\"", text: "Champ, ou sans fond pour un document." },
      { prop: "name", type: "string", text: "Envoie la valeur en unités mineures dans un formulaire (champ caché)." },
      { prop: "parseAmount / formatMoney", type: "work-core", text: "Les mêmes lectures et écritures, pour ton serveur." },
      LOCALE,
    ],
  },
  {
    slug: "amount",
    section: "montants",
    title: "Montant",
    lead: "Un montant exact au centime, écrit pour la langue, dont les chiffres roulent vers chaque nouvelle valeur. Signe, ton signé pour l'argent qui entre et qui sort, notation compacte.",
    installs: "@number-flow/react, @base-ui/react",
    usage: `import { Amount } from "@/components/dahomey/work/amount"

<Amount value={123456} currency="EUR" />            // 1 234,56 €
<Amount value={-4200} currency="EUR" tone="signed" /> // −42,00 €
<Amount value={15000000} currency="XOF" compact />  // 15 M F CFA`,
    a11y: [
      "Le montant est lu en entier par les lecteurs d'écran, sans les chiffres intermédiaires de l'animation.",
      "Sous prefers-reduced-motion, la valeur change sans rouler.",
      "Le ton signé mélange sa couleur au texte pour garder le contraste ; le signe reste écrit.",
    ],
    api: [
      { prop: "value", type: "number", text: "Le montant en unités mineures (centimes, francs)." },
      { prop: "currency", type: "string", default: "\"EUR\"", text: "Code ISO 4217." },
      { prop: "animate", type: "boolean", default: "true", text: "Rouler les chiffres au changement." },
      { prop: "sign", type: "\"auto\" | \"always\" | \"never\"", default: "\"auto\"", text: "Le signe affiché." },
      { prop: "tone", type: "\"none\" | \"signed\"", default: "\"none\"", text: "Entrées en --brand-3, sorties en --destructive." },
      { prop: "compact / hideCurrency", type: "boolean", text: "12,3 k€ ; montant sans symbole." },
      LOCALE,
    ],
  },
];

export const WORK_COUNT = WORK_ITEMS.length;

export const workHref = (slug: string) => `/gestion/${slug}`;
