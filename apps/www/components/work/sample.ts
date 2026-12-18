/*
 * The demo studio of the « Kanban et finance » pages: a small design studio and its clients.
 * Names, numbers and amounts are examples to play with, not figures of the site.
 */
import type { KanbanCardData, KanbanColumn } from "@/registry/dahomey/ui/work/kanban";
import type { Issue, IssuePerson, IssueStatus } from "@/registry/dahomey/ui/work/issue-list";
import type { Transaction, TransactionCategory } from "@/registry/dahomey/ui/work/transactions-table";
import { addDays, type Invoice } from "@/registry/dahomey/ui/work/work-core";

/** Dates are laid out around the visitor's today, so « overdue » and « soon » stay true. */
export const shift = (today: string, days: number) => addDays(today, days);

export const PEOPLE: IssuePerson[] = [
  { id: "afi", name: "Afi Mensah" },
  { id: "kossi", name: "Kossi Agbo" },
  { id: "nadia", name: "Nadia Houngbo" },
  { id: "romain", name: "Romain Dossou" },
];
const who = (id: string) => ({ name: PEOPLE.find((p) => p.id === id)!.name });

export const COLUMNS: KanbanColumn[] = [
  { id: "todo", title: "À faire", color: "var(--muted-foreground)" },
  { id: "doing", title: "En cours", color: "var(--brand-2)", limit: 3 },
  { id: "review", title: "Relecture", color: "var(--brand-3)" },
  { id: "done", title: "Terminé", color: "var(--primary)" },
];

const TAG = {
  site: { label: "Site", color: "var(--brand-2)" },
  print: { label: "Impression", color: "var(--brand-3)" },
  brand: { label: "Identité", color: "var(--primary)" },
  admin: { label: "Gestion", color: "var(--muted-foreground)" },
};

export function sampleCards(today: string): KanbanCardData[] {
  return [
    { id: "c1", column: "todo", ref: "ATG-31", title: "Photographier les tissus de la nouvelle collection", tags: [TAG.site], priority: "medium", due: shift(today, 6) },
    { id: "c2", column: "todo", ref: "ATG-34", title: "Relancer l'imprimeur pour le devis des étiquettes", tags: [TAG.print], priority: "high", assignee: who("kossi"), due: shift(today, 1) },
    { id: "c3", column: "todo", ref: "ATG-36", title: "Écrire la page « À propos »", tags: [TAG.site], priority: "low" },
    { id: "c4", column: "doing", ref: "ATG-27", title: "Déclinaison du logo en monochrome", tags: [TAG.brand], priority: "high", assignee: who("afi"), due: shift(today, 2) },
    { id: "c5", column: "doing", ref: "ATG-29", title: "Grille produits : filtres par motif et par taille", tags: [TAG.site], priority: "medium", assignee: who("romain"), due: shift(today, 4) },
    { id: "c6", column: "doing", ref: "ATG-30", title: "Rapprocher les paiements Mobile Money de novembre", tags: [TAG.admin], priority: "urgent", assignee: who("nadia"), due: shift(today, -1) },
    { id: "c7", column: "review", ref: "ATG-22", title: "Maquette de la page panier", tags: [TAG.site], priority: "medium", assignee: who("romain") },
    { id: "c8", column: "done", ref: "ATG-18", title: "Choix des typographies", tags: [TAG.brand], priority: "none", assignee: who("afi") },
    { id: "c9", column: "done", ref: "ATG-15", title: "Ouvrir le compte du prestataire de paiement", tags: [TAG.admin], priority: "low", assignee: who("nadia") },
  ];
}

export const STATUSES: IssueStatus[] = [
  { id: "backlog", label: "En attente", kind: "backlog" },
  { id: "todo", label: "À faire", kind: "todo" },
  { id: "doing", label: "En cours", kind: "progress" },
  { id: "review", label: "En relecture", kind: "review", color: "var(--brand-3)" },
  { id: "done", label: "Terminé", kind: "done" },
];

export function sampleIssues(today: string): Issue[] {
  return [
    { id: "i1", ref: "ATG-40", title: "Le total du panier ne compte pas la livraison", status: "doing", priority: "urgent", assignee: "romain", due: shift(today, 0), labels: [{ label: "Bogue", color: "var(--destructive)" }] },
    { id: "i2", ref: "ATG-38", title: "Traduire les fiches produits en anglais", status: "todo", priority: "medium", assignee: "afi", due: shift(today, 9), labels: [{ label: "Contenu", color: "var(--brand-2)" }] },
    { id: "i3", ref: "ATG-37", title: "Paiement Mobile Money : message d'échec plus clair", status: "review", priority: "high", assignee: "nadia", due: shift(today, 2), labels: [{ label: "Paiement", color: "var(--brand-3)" }] },
    { id: "i4", ref: "ATG-35", title: "Compresser les photos de la galerie", status: "todo", priority: "low", assignee: null },
    { id: "i5", ref: "ATG-33", title: "Ajouter le suivi de colis dans l'e-mail d'envoi", status: "backlog", priority: "medium", assignee: null, labels: [{ label: "E-mail", color: "var(--primary)" }] },
    { id: "i6", ref: "ATG-32", title: "Facture : afficher le numéro IFU du client", status: "doing", priority: "high", assignee: "kossi", due: shift(today, -2), labels: [{ label: "Factures", color: "var(--brand-2)" }] },
    { id: "i7", ref: "ATG-28", title: "Page 404 aux couleurs de la marque", status: "done", priority: "low", assignee: "afi" },
    { id: "i8", ref: "ATG-26", title: "Mettre en cache la liste des motifs", status: "done", priority: "medium", assignee: "romain" },
    { id: "i9", ref: "ATG-41", title: "Étudier la livraison à Porto-Novo et Abomey", status: "backlog", priority: "none", assignee: null },
  ];
}

export function sampleInvoice(today: string): Invoice {
  return {
    number: "F-2026-0042",
    issueDate: today,
    dueDate: addDays(today, 30),
    currency: "EUR",
    from: { name: "Atelier Ganvié", details: "12 rue des Teinturiers\n69007 Lyon\nSIREN 000 000 000 · TVA FR00 000000000" },
    to: { name: "Maison Kpètè", details: "4 quai de la Fosse\n44000 Nantes" },
    lines: [
      { id: "l1", description: "Identité visuelle : logo, palette et typographies", quantity: 1, unitPrice: 240000, vatRate: 20 },
      { id: "l2", description: "Maquettes du site, par page", quantity: 8, unitPrice: 45000, vatRate: 20 },
      { id: "l3", description: "Atelier de cadrage, par demi-journée", quantity: 1.5, unitPrice: 60000, vatRate: 20 },
      { id: "l4", description: "Ouvrage « Motifs et teintures d'Afrique de l'Ouest »", quantity: 2, unitPrice: 3990, vatRate: 5.5 },
    ],
    vatMode: "line",
    globalVatRate: 20,
    discount: { kind: "percent", value: 5 },
    notes: "Merci pour votre confiance. Les fichiers sources sont livrés à réception du paiement.",
    terms: "Paiement à 30 jours. Pénalités de retard : trois fois le taux d'intérêt légal. Indemnité forfaitaire pour frais de recouvrement : 40 €.",
    payment: "Virement : FR76 0000 0000 0000 0000 0000 000\nRéférence : F-2026-0042",
  };
}

export const MENTIONS = ["Atelier Ganvié SAS au capital de 5 000 € · SIREN 000 000 000 · TVA FR00 000000000", "Exemple de démonstration : numéros fictifs."];

export const CATEGORIES: TransactionCategory[] = [
  { id: "ventes", label: "Ventes", color: "var(--brand-3)" },
  { id: "fournitures", label: "Fournitures", color: "var(--brand-2)" },
  { id: "loyer", label: "Loyer", color: "var(--primary)" },
  { id: "transport", label: "Transport", color: "#c2703d" },
  { id: "salaires", label: "Salaires", color: "#8a8d82" },
  { id: "telecom", label: "Télécoms", color: "#5a8fb8" },
];

export function sampleTransactions(today: string): Transaction[] {
  const d = (n: number) => shift(today, -n);
  return [
    { id: "t1", date: d(0), description: "Commande en ligne #1048", counterparty: "Boutique en ligne", amount: 48500, category: "ventes", status: "pending" },
    { id: "t2", date: d(1), description: "Virement Maison Kpètè", counterparty: "Maison Kpètè", amount: 1250000, category: "ventes", receipt: true },
    { id: "t3", date: d(1), description: "Tissu wax, 40 mètres", counterparty: "Marché Dantokpa", amount: -186000, category: "fournitures", receipt: true },
    { id: "t4", date: d(2), description: "Carburant livraison", counterparty: "Station Akpakpa", amount: -25000, category: "transport" },
    { id: "t5", date: d(3), description: "Recharge Mobile Money", amount: -10000, category: null },
    { id: "t6", date: d(4), description: "Commande en ligne #1043", counterparty: "Boutique en ligne", amount: 72000, category: "ventes" },
    { id: "t7", date: d(5), description: "Loyer de l'atelier", counterparty: "SCI Les Cocotiers", amount: -250000, category: "loyer", receipt: true },
    { id: "t8", date: d(6), description: "Forfait internet fibre", amount: -22500, category: "telecom" },
    { id: "t9", date: d(7), description: "Salaire Afi Mensah", amount: -320000, category: "salaires" },
    { id: "t10", date: d(7), description: "Salaire Kossi Agbo", amount: -290000, category: "salaires" },
    { id: "t11", date: d(9), description: "Fil et aiguilles", counterparty: "Mercerie du Port", amount: -14500, category: null },
    { id: "t12", date: d(10), description: "Acompte atelier broderie", counterparty: "Association Tè", amount: 150000, category: null },
    { id: "t13", date: d(12), description: "Taxi-moto, rendez-vous client", amount: -2500, category: "transport" },
  ];
}
