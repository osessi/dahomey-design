/*
 * The demo workspace of the « Coque et réglages » pages: a small team in Cotonou. Names and
 * events are examples to play with, not figures of the site. Times are relative to the moment
 * the page is opened.
 */
import type { ApiKey, ApiScope } from "@/registry/dahomey/ui/app/api-keys";
import type { AuditEntry } from "@/registry/dahomey/ui/app/audit-log";
import type { AppNotification } from "@/registry/dahomey/ui/app/notification-center";
import type { NotificationPrefs, PrefChannel, PrefEvent } from "@/registry/dahomey/ui/app/notification-preferences";
import type { TeamMember, TeamRole } from "@/registry/dahomey/ui/app/team-members";
import type { WebhookDelivery, WebhookEndpoint, WebhookEvent } from "@/registry/dahomey/ui/app/webhooks";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const ago = (ms: number, now = Date.now()) => now - ms;

export function sampleNotifications(now = Date.now()): AppNotification[] {
  return [
    { id: "n1", kind: "mention", title: "Kossi t'a mentionnée dans « Devis Ganvié »", body: "« @Afi tu peux relire le chiffrage avant 16 h ? »", at: ago(4 * MIN, now), actor: { name: "Kossi Adjovi" } },
    { id: "n2", kind: "success", title: "Facture F-2026-118 payée", body: "Hôtel du Lac a réglé 1 250 000 FCFA par virement.", at: ago(52 * MIN, now) },
    { id: "n3", kind: "comment", title: "Fifamè a commenté la maquette d'accueil", body: "Les marges du héros me vont, on garde.", at: ago(3 * HOUR, now), actor: { name: "Fifamè Dossou" }, read: true },
    { id: "n4", kind: "security", title: "Nouvelle connexion depuis Parakou", body: "Chrome sur Windows. Si ce n'est pas toi, change ton mot de passe.", at: ago(DAY + 2 * HOUR, now) },
    { id: "n5", kind: "warning", title: "Ta clé « Zapier, formulaire » expire dans 6 jours", at: ago(DAY + 6 * HOUR, now), read: true },
    { id: "n6", kind: "info", title: "Codjo a rejoint l'espace", at: ago(4 * DAY, now), actor: { name: "Codjo Hounsou" }, read: true },
  ];
}

export const INCOMING: Omit<AppNotification, "id" | "at">[] = [
  { kind: "mention", title: "Codjo t'a mentionnée dans « Planning de janvier »", body: "« @Afi on décale la livraison au 14 ? »", actor: { name: "Codjo Hounsou" } },
  { kind: "success", title: "Facture F-2026-121 payée", body: "Boutique Tokpa a réglé 380 000 FCFA par Mobile Money." },
  { kind: "comment", title: "Kossi a répondu à ton commentaire", body: "« Oui, je m'en occupe ce soir. »", actor: { name: "Kossi Adjovi" } },
];

export const ROLES: TeamRole[] = [
  { id: "owner", label: "Propriétaire", description: "Tout, y compris l'offre, la facturation et la suppression de l'espace." },
  { id: "admin", label: "Administrateur", description: "Gère les membres, les réglages et les intégrations." },
  { id: "member", label: "Membre", description: "Crée et modifie le travail de l'équipe." },
  { id: "viewer", label: "Lecteur", description: "Consulte sans rien modifier." },
];

export function sampleMembers(now = Date.now()): TeamMember[] {
  return [
    { id: "u-afi", name: "Afi Mensah", email: "afi@atelier-ganvie.bj", role: "owner", status: "active", at: ago(2 * MIN, now) },
    { id: "u-kossi", name: "Kossi Adjovi", email: "kossi@atelier-ganvie.bj", role: "admin", status: "active", at: ago(40 * MIN, now) },
    { id: "u-fifame", name: "Fifamè Dossou", email: "fifame@atelier-ganvie.bj", role: "member", status: "active", at: ago(5 * HOUR, now) },
    { id: "u-codjo", name: "Codjo Hounsou", email: "codjo@atelier-ganvie.bj", role: "viewer", status: "active", at: ago(3 * DAY, now) },
    { id: "u-inv", email: "sena.agossou@gmail.com", role: "member", status: "invited", at: ago(2 * DAY, now) },
  ];
}

export const SCOPES: ApiScope[] = [
  { id: "contacts:read", label: "Lire les contacts", description: "Liste et fiches des contacts, sans les modifier." },
  { id: "contacts:write", label: "Modifier les contacts", description: "Créer, modifier et fusionner des contacts.", sensitive: true },
  { id: "invoices:read", label: "Lire les factures", description: "Montants, statuts et pièces jointes." },
  { id: "webhooks:manage", label: "Gérer les webhooks", description: "Ajouter et supprimer des points d'arrivée.", sensitive: true },
];

export function sampleKeys(now = Date.now()): ApiKey[] {
  return [
    { id: "k1", name: "Zapier, formulaire du site", prefix: "dh_live_q7Rm…", scopes: ["contacts:write"], createdAt: ago(84 * DAY, now), lastUsedAt: ago(9 * MIN, now), expiresAt: now + 6 * DAY },
    { id: "k2", name: "CRM, synchronisation", prefix: "dh_live_Bv3k…", scopes: ["contacts:read", "invoices:read"], createdAt: ago(31 * DAY, now), lastUsedAt: ago(2 * HOUR, now), expiresAt: null },
    { id: "k3", name: "Ancien script d'export", prefix: "dh_live_x2Pa…", scopes: ["invoices:read"], createdAt: ago(200 * DAY, now), lastUsedAt: ago(61 * DAY, now), revokedAt: ago(20 * DAY, now) },
  ];
}

export const WEBHOOK_EVENTS: WebhookEvent[] = [
  { id: "contact.created", label: "Contact créé", description: "Un contact arrive par un formulaire, un import ou l'API." },
  { id: "invoice.paid", label: "Facture payée", description: "Le paiement d'une facture est confirmé." },
  { id: "member.joined", label: "Membre arrivé", description: "Une invitation est acceptée." },
];

function deliveries(seed: number, count: number, now: number, failEvery: number): WebhookDelivery[] {
  return Array.from({ length: count }, (_, i) => {
    const ok = failEvery === 0 || (i + seed) % failEvery !== 0;
    return {
      id: `d${seed}-${i}`,
      event: WEBHOOK_EVENTS[(i + seed) % 2].id,
      ok,
      status: ok ? 200 : i % 2 ? 0 : 503,
      at: ago(i * 47 * MIN + seed * 7 * MIN, now),
      durationMs: ok ? 80 + ((i * 37 + seed * 11) % 140) : 10_000,
      attempt: ok ? 1 : 1 + (i % 3),
    };
  });
}

export function sampleEndpoints(now = Date.now()): WebhookEndpoint[] {
  return [
    { id: "w1", url: "https://crm.atelier-ganvie.bj/hooks/dahomey", description: "Synchronisation CRM", events: ["contact.created", "invoice.paid"], enabled: true, deliveries: deliveries(1, 24, now, 0) },
    { id: "w2", url: "https://api.comptable-cotonou.bj/v1/events", description: "Cabinet comptable", events: ["invoice.paid"], enabled: true, deliveries: deliveries(2, 18, now, 6) },
  ];
}

export const CHANNELS: PrefChannel[] = [
  { id: "app", label: "Dans l'app" },
  { id: "email", label: "E-mail" },
  { id: "sms", label: "SMS", available: false, reason: "Ajoute un numéro de téléphone pour l'activer." },
];

export const EVENTS: PrefEvent[] = [
  { id: "mention", label: "Mentions", description: "Quelqu'un te cite dans un commentaire.", group: "Travail" },
  { id: "comment", label: "Réponses", description: "Une réponse à un fil que tu suis.", group: "Travail" },
  { id: "invoice", label: "Paiements reçus", group: "Facturation" },
  { id: "overdue", label: "Factures en retard", group: "Facturation" },
  { id: "login", label: "Nouvelle connexion", description: "Toujours envoyé par e-mail.", group: "Sécurité", locked: ["email"] },
];

export const DEFAULT_PREFS: NotificationPrefs = {
  matrix: { mention: ["app", "email"], comment: ["app"], invoice: ["app", "email"], overdue: ["email"], login: ["app"] },
  quiet: { enabled: true, from: "21:00", to: "07:00" },
  digest: "daily",
};

const ACTORS = [
  { name: "Afi Mensah", email: "afi@atelier-ganvie.bj" },
  { name: "Kossi Adjovi", email: "kossi@atelier-ganvie.bj" },
  { name: "Fifamè Dossou", email: "fifame@atelier-ganvie.bj" },
];

export function sampleAudit(now = Date.now()): AuditEntry[] {
  const rows: Omit<AuditEntry, "id" | "at">[] = [
    { actor: ACTORS[0], action: "member.invite", summary: "a invité sena.agossou@gmail.com comme Membre", target: { type: "membre", label: "sena.agossou@gmail.com" }, ip: "102.64.10.4", after: { email: "sena.agossou@gmail.com", role: "member" } },
    { actor: ACTORS[1], action: "key.create", summary: "a créé la clé « CRM, synchronisation »", target: { type: "clé", label: "CRM, synchronisation" }, ip: "41.85.161.20", after: { scopes: "contacts:read, invoices:read", expires: "jamais" } },
    { actor: null, action: "invoice.update", summary: "a passé la facture F-2026-118 à « payée »", target: { type: "facture", label: "F-2026-118" }, before: { status: "envoyée" }, after: { status: "payée", paid_at: "8 déc. 2026" } },
    { actor: ACTORS[0], action: "workspace.update", summary: "a changé le fuseau de l'espace", ip: "102.64.10.4", before: { timezone: "Europe/Paris" }, after: { timezone: "Africa/Porto-Novo" } },
    { actor: ACTORS[2], action: "contact.export", summary: "a exporté 1 284 contacts en CSV", target: { type: "export", label: "contacts-2026-12.csv" }, ip: "197.234.219.7" },
    { actor: ACTORS[1], action: "member.update", summary: "a nommé Fifamè Dossou Membre", target: { type: "membre", label: "Fifamè Dossou" }, ip: "41.85.161.20", before: { role: "viewer" }, after: { role: "member" } },
    { actor: ACTORS[0], action: "key.revoke", summary: "a révoqué la clé « Ancien script d'export »", target: { type: "clé", label: "Ancien script d'export" }, ip: "102.64.10.4", before: { status: "active" }, after: { status: "révoquée" } },
    { actor: ACTORS[1], action: "webhook.create", summary: "a ajouté un webhook vers api.comptable-cotonou.bj", target: { type: "webhook", label: "api.comptable-cotonou.bj" }, ip: "41.85.161.20", after: { events: "invoice.paid" } },
    { actor: ACTORS[2], action: "session.login", summary: "s'est connectée depuis Abomey-Calavi", ip: "197.234.219.7" },
    { actor: null, action: "backup.create", summary: "a sauvegardé l'espace (412 Mo)" },
    { actor: ACTORS[0], action: "plan.update", summary: "a choisi l'offre Pro annuelle", before: { plan: "Essentiel" }, after: { plan: "Pro", billing: "annuel" }, ip: "102.64.10.4" },
    { actor: ACTORS[1], action: "contact.delete", summary: "a supprimé 3 contacts en double", target: { type: "contacts", label: "3 doublons" }, ip: "41.85.161.20" },
  ];
  const gaps = [18 * MIN, 2 * HOUR, 5 * HOUR, 9 * HOUR, DAY + HOUR, DAY + 4 * HOUR, DAY + 7 * HOUR, 2 * DAY + 3 * HOUR, 2 * DAY + 8 * HOUR, 3 * DAY + 2 * HOUR, 4 * DAY + 5 * HOUR, 4 * DAY + 9 * HOUR];
  const out: AuditEntry[] = [];
  // Three passes over the week give a log long enough to page through.
  for (let pass = 0; pass < 3; pass++)
    rows.forEach((r, i) => out.push({ ...r, id: `a${pass}-${i}`, at: ago(gaps[i] + pass * 5 * DAY, now) }));
  return out;
}
