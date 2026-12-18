/*
 * The application family (« Coque et réglages »): one entry per registry item of
 * registry-app.json, with its French copy, its API and its keyboard notes. items.test.ts
 * checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type AppSection = "coque" | "reglages" | "notifications" | "accueil";

export const APP_SECTIONS: { id: AppSection; label: string }[] = [
  { id: "coque", label: "Coque et navigation" },
  { id: "reglages", label: "Réglages" },
  { id: "notifications", label: "Notifications" },
  { id: "accueil", label: "Premiers pas" },
];

export type AppItem = {
  slug: string;
  section: AppSection;
  title: string;
  lead: string;
  /** What gets installed besides the item's own files. */
  installs: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes, des dates relatives et des heures." };

export const APP_ITEMS: AppItem[] = [
  {
    slug: "app-shell",
    section: "coque",
    title: "Coque d'application",
    lead: "Le cadre d'une application : barre latérale de 248 px qui se replie en rail d'icônes (bouton ou ⌘/Ctrl + B, choix gardé), barre du haut, espace de travail. En dessous de sa largeur mobile, un tiroir qui se ferme quand on suit un lien.",
    installs: "motion, @base-ui/react",
    usage: `import { AppShell, ShellUser, ShellWorkspace } from "@/components/dahomey/app/app-shell"
import { NavRail, NavRailItem, NavRailSection } from "@/components/dahomey/app/nav-rail"

<AppShell
  storageKey="sidebar"
  pathname={pathname}
  brand={<ShellWorkspace workspaces={spaces} value={space} onValueChange={setSpace} />}
  navigation={
    <NavRail linkAs={Link}>
      <NavRailSection>
        <NavRailItem href="/" label="Accueil" icon={<Home />} active={pathname === "/"} />
        <NavRailItem href="/messages" label="Messages" icon={<Inbox />} badge={3} />
      </NavRailSection>
    </NavRail>
  }
  footer={<ShellUser name="Afi Mensah" email="afi@exemple.bj" items={menu} />}
  topbar={<h1 className="text-sm font-semibold">Accueil</h1>}
>
  {children}
</AppShell>`,
    a11y: [
      "Le bouton du menu dit ce qu'il fera (« Replier le menu », « Ouvrir le menu »), porte aria-expanded et le raccourci ⌘/Ctrl + B (aria-keyshortcuts).",
      "La barre latérale est une région nommée « Navigation » ; sur mobile, le tiroir est une fenêtre Base UI : focus piégé, Échap ferme, le focus revient au bouton.",
      "Le tiroir se ferme quand un lien est suivi et quand pathname change ; le rail replié garde un nom accessible et une infobulle sur chaque entrée.",
      "Les menus d'espace et de compte sont des menus Base UI : flèches, Entrée, Échap ; l'espace actif porte la rosette.",
    ],
    api: [
      { prop: "brand / search / navigation / footer", type: "ReactNode", text: "Les zones de la barre latérale, de haut en bas." },
      { prop: "topbar", type: "ReactNode", text: "La barre du haut, à droite du bouton de menu : titre ou fil d'Ariane, puis actions." },
      { prop: "collapsed / defaultCollapsed / onCollapsedChange", type: "boolean", text: "Rail replié, contrôlé ou non." },
      { prop: "storageKey", type: "string", text: "Garde le choix dans localStorage, relu après le premier rendu." },
      { prop: "pathname", type: "string", text: "Le chemin courant : le tiroir mobile se ferme quand il change." },
      { prop: "mobileBelow", type: "number", default: "768", text: "Largeur de la coque, en px, sous laquelle la barre devient un tiroir (sa propre largeur, pas celle de l'écran)." },
      { prop: "shortcut", type: "boolean", default: "true", text: "⌘/Ctrl + B replie ou ouvre." },
      { prop: "contained", type: "boolean", default: "false", text: "Posée dans une page (aperçu, démo) : l'espace de travail n'est plus le main de la page." },
      { prop: "ShellWorkspace / ShellUser", type: "composants", text: "L'espace en tête (menu pour en changer) et la personne connectée en pied (menu de compte)." },
      { prop: "useAppShell()", type: "hook", text: "{ collapsed, mobile, drawerOpen, toggle, closeDrawer } pour une zone qui en a besoin." },
    ],
  },
  {
    slug: "nav-rail",
    section: "coque",
    title: "Rail de navigation",
    lead: "Des entrées qui bougent ensemble : le surlignage suit le pointeur et le focus avec un ressort sans rebond, la surface de la page active glisse vers la suivante. Compteurs qui sautent quand ils changent, entrées « Bientôt », mode replié avec infobulles.",
    installs: "motion, @base-ui/react",
    usage: `import { NavRail, NavRailItem, NavRailSection } from "@/components/dahomey/app/nav-rail"

<NavRail label="Navigation principale" linkAs={Link}>
  <NavRailSection title="Espace">
    <NavRailItem href="/" label="Accueil" icon={<Home />} active />
    <NavRailItem href="/inbox" label="Boîte de réception" icon={<Inbox />} badge={12} />
    <NavRailItem href="/rapports" label="Rapports" icon={<Chart />} soon />
  </NavRailSection>
</NavRail>`,
    a11y: [
      "Haut et Bas parcourent les entrées, Début et Fin vont aux extrémités ; Tab reste disponible pour chacune.",
      "L'entrée de la page porte aria-current=\"page\" ; un compteur est dit dans le nom (« Boîte de réception, 12 »).",
      "Une entrée « Bientôt » n'est pas un lien : role=link avec aria-disabled, et son nom dit qu'elle arrive.",
      "Replié, chaque entrée garde son nom accessible et montre une infobulle à droite au survol comme au focus.",
      "Sous prefers-reduced-motion, le surlignage et la surface active sautent sans glisser.",
    ],
    api: [
      { prop: "label", type: "string", default: "\"Navigation principale\"", text: "Le nom de la navigation." },
      { prop: "collapsed", type: "boolean", text: "Icônes seules ; par défaut, l'état de la coque." },
      { prop: "linkAs", type: "ElementType", default: "\"a\"", text: "Le lien de ton routeur (Link de Next) ; reçoit href, className, aria-current." },
      { prop: "NavRailItem", type: "{ href, label, icon, active?, badge?, description?, soon?, onClick? }", text: "Une entrée ; badge est un nombre (0 le cache, au-delà de 99 « 99+ ») ou un nœud court." },
      { prop: "NavRailSection", type: "{ title?, children }", text: "Un groupe titré ; le titre se cache en mode replié." },
      { prop: "soonLabel", type: "string", default: "\"Bientôt\"", text: "Le mot des entrées pas encore disponibles." },
    ],
  },
  {
    slug: "unsaved-changes-bar",
    section: "coque",
    title: "Barre de modifications",
    lead: "Une barre qui monte quand un formulaire a des modifications non enregistrées : Enregistrer et Annuler, ⌘/Ctrl + S depuis n'importe où, une alerte avant de quitter la page, un coup de coude à la demande, et une marge pour ne jamais cacher le dernier champ.",
    installs: "motion",
    usage: `import { UnsavedChangesBar, UnsavedChangesSpacer } from "@/components/dahomey/app/unsaved-changes-bar"

<form>
  {/* … */}
  <UnsavedChangesSpacer dirty={dirty} />
</form>
<UnsavedChangesBar
  dirty={dirty}
  count={changed.length}
  onSave={() => save(values)}
  onDiscard={() => reset()}
/>`,
    a11y: [
      "La barre est une région nommée ; son message est un statut, dit quand elle apparaît.",
      "⌘/Ctrl + S enregistre tant qu'il y a des modifications (aria-keyshortcuts sur le bouton) ; le raccourci affiché suit la plateforme.",
      "Pendant l'enregistrement, les boutons sont désactivés et le libellé devient « Enregistrement… ».",
      "Quitter la page avec des modifications demande confirmation au navigateur (warnOnLeave).",
    ],
    api: [
      { prop: "dirty", type: "boolean", text: "Quelque chose reste à enregistrer : la barre apparaît." },
      { prop: "onSave", type: "() => void | Promise", text: "Enregistre ; si une promesse est rendue, la barre suit son état." },
      { prop: "onDiscard", type: "() => void", text: "Annule les modifications ; sans lui, pas de bouton Annuler." },
      { prop: "count", type: "number", text: "Nombre de champs modifiés, dit dans le message." },
      { prop: "attention", type: "number", text: "Change-le pour secouer la barre (une navigation bloquée)." },
      { prop: "position", type: "\"fixed\" | \"sticky\"", default: "\"fixed\"", text: "Collée à l'écran, ou en bas de son conteneur qui défile." },
      { prop: "shortcut / warnOnLeave", type: "boolean", default: "true", text: "Le raccourci d'enregistrement, l'alerte avant de quitter." },
    ],
  },
  {
    slug: "feature-gate",
    section: "coque",
    title: "Accès par offre",
    lead: "Une fonction qui dépend de l'offre, fermée par défaut : rien n'est rendu tant que l'accès n'est pas confirmé ; refusé, un aperçu inerte sous un cadenas avec ce que l'offre apporte et une seule action ; un échec de vérification se réessaie.",
    installs: "@base-ui/react",
    usage: `import { FeatureGate } from "@/components/dahomey/app/feature-gate"

<FeatureGate
  check={() => fetch("/api/access/reports").then((r) => r.ok)}
  title="Rapports avancés"
  message="Croise tes ventes par canal et par période."
  plan={{ name: "Pro", price: "19 € par mois", benefits: ["Rapports sans limite", "Export CSV"] }}
  onUpgrade={() => router.push("/offres")}
>
  <Reports />
</FeatureGate>`,
    a11y: [
      "Refusé, l'aperçu est inert et aria-hidden : rien n'y est atteignable au clavier ni lu.",
      "La carte du cadenas est une section titrée ; le bouton dit ce qu'il fait (« Passer au plan Pro »).",
      "La vérification en cours est un statut nommé ; l'échec est une alerte avec Réessayer.",
      "La fenêtre de l'offre est un dialogue Base UI : focus piégé, Échap ferme.",
    ],
    api: [
      { prop: "allowed", type: "boolean", text: "Accès connu. Sinon, check le demande." },
      { prop: "check", type: "() => Promise<boolean>", text: "Demande l'accès ; un rejet donne l'état récupérable, jamais le contenu." },
      { prop: "title / message", type: "string", text: "Ce que dit le cadenas." },
      { prop: "mode", type: "\"upgrade\" | \"activate\"", default: "\"upgrade\"", text: "L'offre n'a pas la fonction, ou l'a mais elle est coupée." },
      { prop: "plan", type: "{ name, price?, benefits?, href? }", text: "L'offre qui l'inclut ; ses avantages s'ouvrent avant l'action." },
      { prop: "onUpgrade / onActivate", type: "() => void", text: "L'action du bouton." },
      { prop: "preview", type: "boolean", default: "true", text: "Le contenu estompé derrière le cadenas." },
    ],
  },
  {
    slug: "settings-layout",
    section: "reglages",
    title: "Page de réglages",
    lead: "Le cadre d'une page de réglages : les sections en liste verticale dont la surface active glisse, une rangée d'onglets sur un écran étroit, des sections titrées avec leur propre pied, des lignes nom et description à gauche, contrôle à droite, et une zone sensible.",
    installs: "motion",
    usage: `import { SettingsLayout, SettingsPanel, SettingsRow, SettingsSection } from "@/components/dahomey/app/settings-layout"

<SettingsLayout sections={[{ id: "compte", label: "Compte" }, { id: "securite", label: "Sécurité" }]}>
  <SettingsPanel id="compte">
    <SettingsSection title="Profil" footer={<Button>Enregistrer</Button>}>
      <SettingsRow label="Nom affiché" htmlFor="nom">
        <Input id="nom" defaultValue="Afi Mensah" />
      </SettingsRow>
    </SettingsSection>
  </SettingsPanel>
</SettingsLayout>`,
    a11y: [
      "Les sections forment une liste d'onglets (WAI) verticale, ou horizontale quand elle est étroite : flèches, Début et Fin, activation immédiate.",
      "Chaque panneau est un tabpanel lié à son onglet ; il prend le focus au Tab suivant.",
      "Chaque SettingsSection est une région titrée ; SettingsRow lie son libellé au contrôle par htmlFor.",
    ],
    api: [
      { prop: "sections", type: "{ id, label, icon?, group?, badge? }[]", text: "Les sections ; group ajoute un intertitre." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "Section choisie, contrôlée ou non." },
      { prop: "title", type: "ReactNode", text: "Au-dessus de la liste." },
      { prop: "stackBelow", type: "number", default: "720", text: "Largeur sous laquelle la liste devient une rangée d'onglets." },
      { prop: "SettingsPanel", type: "{ id, children }", text: "Le contenu d'une section, rendu quand elle est choisie." },
      { prop: "SettingsSection", type: "{ title, description?, footer?, tone?: \"danger\" }", text: "Un groupe de réglages." },
      { prop: "SettingsRow", type: "{ label, description?, htmlFor?, children }", text: "Un réglage et son contrôle ; empilé sur téléphone." },
    ],
  },
  {
    slug: "notification-preferences",
    section: "reglages",
    title: "Préférences de notifications",
    lead: "Qui prévient de quoi, et comment : une case par évènement et par canal, une case d'en-tête par canal (mixte quand seulement certains), les canaux pas encore configurés grisés avec la raison, la sécurité verrouillée, des heures calmes et le résumé des e-mails.",
    installs: "@base-ui/react, la case à cocher et l'interrupteur Dahomey",
    usage: `import { NotificationPreferences } from "@/components/dahomey/app/notification-preferences"

<NotificationPreferences
  channels={[{ id: "app", label: "Dans l'app" }, { id: "email", label: "E-mail" }, { id: "sms", label: "SMS", available: false, reason: "Ajoute un numéro pour l'activer" }]}
  events={[{ id: "mention", label: "Mentions" }, { id: "login", label: "Nouvelle connexion", locked: ["email"] }]}
  value={prefs}
  onValueChange={setPrefs}
/>`,
    a11y: [
      "La grille est un vrai tableau : en-têtes de colonnes (canaux) et de lignes (évènements) ; chaque case a un nom complet (« E-mail pour « Mentions » »).",
      "La case d'en-tête d'un canal est mixte (aria-checked=\"mixed\") quand seuls certains évènements l'utilisent.",
      "Un canal indisponible est désactivé et sa raison est lue ; une case verrouillée dit pourquoi.",
      "Le résumé des e-mails est un groupe radio : flèches pour changer.",
    ],
    api: [
      { prop: "channels", type: "{ id, label, icon?, available?, reason? }[]", text: "Les canaux, en colonnes." },
      { prop: "events", type: "{ id, label, description?, group?, locked? }[]", text: "Les évènements, en lignes ; locked garde des canaux allumés." },
      { prop: "value / defaultValue / onValueChange", type: "{ matrix, quiet, digest }", text: "matrix : les canaux de chaque évènement ; quiet : { enabled, from, to } ; digest : \"instant\" | \"daily\" | \"weekly\"." },
      { prop: "showDigest", type: "boolean", default: "true", text: "Le choix du résumé des e-mails." },
      { prop: "stackBelow", type: "number", default: "620", text: "Largeur sous laquelle chaque évènement devient une carte." },
    ],
  },
  {
    slug: "team-members",
    section: "reglages",
    title: "Membres et rôles",
    lead: "L'équipe avec ses rôles et ses places : inviter plusieurs adresses d'un coup (vérifiées pendant la saisie, un rôle expliqué), changer un rôle sur place, renvoyer ou annuler une invitation, retirer quelqu'un après confirmation. Le dernier propriétaire ne peut jamais partir.",
    installs: "@base-ui/react",
    usage: `import { TeamMembers } from "@/components/dahomey/app/team-members"

<TeamMembers
  roles={[{ id: "owner", label: "Propriétaire" }, { id: "admin", label: "Administrateur" }, { id: "member", label: "Membre" }]}
  members={members}
  onMembersChange={setMembers}
  currentUserId={me.id}
  seats={10}
  onInvite={(emails, role) => invite(emails, role)}
/>`,
    a11y: [
      "Chaque sélecteur de rôle a un nom (« Rôle de Kossi Adjovi ») ; celui du dernier propriétaire est désactivé et dit pourquoi.",
      "Les boutons d'une ligne sont nommés avec la personne (« Retirer de l'équipe : Kossi Adjovi »).",
      "Retirer passe par une alertdialog ; chaque changement est annoncé dans une zone live.",
      "Les adresses invalides et le manque de places sont dits sous le champ, lié par aria-describedby.",
    ],
    api: [
      { prop: "roles", type: "{ id, label, description? }[]", text: "Les rôles, expliqués dans l'invitation." },
      { prop: "members / defaultMembers / onMembersChange", type: "TeamMember[]", text: "{ id, name?, email, role, status?: \"active\" | \"invited\", at?, avatar? }." },
      { prop: "currentUserId", type: "string", text: "Marqué « Vous » ; on ne se retire pas soi-même ici." },
      { prop: "seats", type: "number", text: "Les places de l'offre ; sans lui, pas de limite." },
      { prop: "onInvite / onResend", type: "fonctions", text: "Tes appels serveur, après la mise à jour de la liste." },
      LOCALE,
    ],
  },
  {
    slug: "api-keys",
    section: "reglages",
    title: "Clés d'API",
    lead: "Les clés d'API avec leurs permissions, leur état, leur dernière utilisation et leur fin. La clé secrète n'est montrée qu'une fois, avec Copier, puis oubliée. Renouveler laisse un délai à l'ancienne, révoquer passe par une confirmation.",
    installs: "@base-ui/react, la case à cocher Dahomey",
    usage: `import { ApiKeys } from "@/components/dahomey/app/api-keys"

<ApiKeys
  scopes={[{ id: "contacts:read", label: "Lire les contacts" }, { id: "contacts:write", label: "Modifier les contacts", sensitive: true }]}
  keys={keys}
  onKeysChange={setKeys}
  onCreate={async (input) => (await fetch("/api/keys", { method: "POST", body: JSON.stringify(input) })).json()}
/>`,
    a11y: [
      "La clé révélée est dans un dialogue titré, sélectionnable d'un clic ; Copier confirme par un texte lu.",
      "Les permissions sensibles sont signalées par un mot, pas seulement une couleur.",
      "Révoquer passe par une alertdialog qui dit que c'est irréversible ; chaque action est annoncée.",
      "Les erreurs du formulaire sont des alertes liées à leur champ.",
    ],
    api: [
      { prop: "scopes", type: "{ id, label, description?, sensitive? }[]", text: "Les permissions proposées ; aucune n'est cochée au départ." },
      { prop: "keys / defaultKeys / onKeysChange", type: "ApiKey[]", text: "{ id, name, prefix, scopes, createdAt, lastUsedAt?, expiresAt?, revokedAt? }." },
      { prop: "onCreate", type: "(input) => Promise<{ key, secret }>", text: "Crée la clé sur ton serveur et rend son secret une fois. Sans lui, le navigateur en tire une (démo)." },
      { prop: "onRevoke", type: "(key) => void", text: "Ton appel serveur à la révocation." },
      { prop: "secretPrefix", type: "string", default: "\"dh_live\"", text: "Le début des secrets de démo." },
      LOCALE,
    ],
  },
  {
    slug: "webhooks",
    section: "reglages",
    title: "Webhooks",
    lead: "Les points d'arrivée des évènements : ce qu'ils reçoivent, en marche ou en pause, les derniers envois en bande avec le taux de réussite, l'historique sur place avec Renvoyer, un envoi de test. L'adresse est vérifiée avec la raison en clair, le secret montré une fois.",
    installs: "@base-ui/react, la case à cocher et l'interrupteur Dahomey",
    usage: `import { Webhooks } from "@/components/dahomey/app/webhooks"

<Webhooks
  events={[{ id: "contact.created", label: "Contact créé" }, { id: "invoice.paid", label: "Facture payée" }]}
  endpoints={endpoints}
  onEndpointsChange={setEndpoints}
  onTest={(endpoint) => api.sendTest(endpoint.id)}
  onRedeliver={(endpoint, delivery) => api.redeliver(delivery.id)}
/>`,
    a11y: [
      "L'adresse est vérifiée en quittant le champ ; la raison d'un refus est une alerte liée au champ (https, réseau privé, mot de passe dans l'adresse).",
      "L'historique s'ouvre sur place (aria-expanded, aria-controls) et est un tableau avec légende.",
      "La bande des envois est décorative : le taux de réussite est dit en texte, avec le nombre d'envois.",
      "L'interrupteur de chaque point d'arrivée porte son adresse dans son nom ; chaque résultat d'envoi est annoncé.",
    ],
    api: [
      { prop: "events", type: "{ id, label, description? }[]", text: "Les évènements qu'on peut recevoir ; tous cochés au départ." },
      { prop: "endpoints / defaultEndpoints / onEndpointsChange", type: "WebhookEndpoint[]", text: "{ id, url, description?, events, enabled, deliveries? }." },
      { prop: "onCreate", type: "(input) => Promise<{ endpoint, secret }>", text: "Crée le point d'arrivée et rend le secret de signature une fois." },
      { prop: "onTest / onRedeliver", type: "fonctions", text: "Envoient un test ou renvoient un échec, et rendent l'envoi ; sans eux, pas de bouton." },
      { prop: "signatureHeader", type: "string", default: "\"Webhook-Signature\"", text: "L'en-tête lu par le récepteur, dans l'exemple de vérification." },
      LOCALE,
    ],
  },
  {
    slug: "audit-log",
    section: "reglages",
    title: "Journal d'audit",
    lead: "Qui a fait quoi, et quand, jour par jour : la nature de chaque action lue dans son verbe, une recherche qui ignore les accents, des filtres par nature et par personne, l'export CSV, et un panneau latéral avec l'enregistrement complet et les champs avant et après.",
    installs: "@base-ui/react",
    usage: `import { AuditLog } from "@/components/dahomey/app/audit-log"

<AuditLog
  entries={[
    { id: "1", at: "2026-12-08T09:12:00Z", actor: { name: "Afi Mensah" }, action: "member.invite", summary: "a invité kossi@exemple.bj", ip: "102.64.10.4" },
  ]}
/>`,
    a11y: [
      "Chaque jour est une section nommée ; chaque entrée est un bouton qui dit qui, quoi et la nature de l'action.",
      "Les filtres de nature sont des boutons à bascule (aria-pressed) avec leur compte ; le nombre d'entrées affichées est annoncé.",
      "Le détail s'ouvre dans un dialogue latéral Base UI : titre, description, Fermer nommé, Échap.",
      "Avant et après sont un tableau : la valeur retirée est barrée et dite, pas seulement colorée.",
    ],
    api: [
      { prop: "entries", type: "AuditEntry[]", text: "{ id, at, actor: { name, email?, avatar? } | null, action, summary, target?, ip?, before?, after? }." },
      { prop: "pageSize", type: "number", default: "20", text: "Entrées montrées d'abord ; « Afficher plus » en ajoute autant." },
      { prop: "exportName", type: "string", default: "\"journal-audit\"", text: "Le nom du fichier CSV exporté." },
      LOCALE,
    ],
  },
  {
    slug: "notification-center",
    section: "notifications",
    title: "Centre de notifications",
    lead: "Une cloche avec le nombre de non-lues, qui se balance une fois quand une notification arrive, et un panneau par jour avec Toutes et Non lues, Tout marquer comme lu, l'archivage de chaque ligne. NotificationList donne la même liste pour une page.",
    installs: "motion, @base-ui/react",
    usage: `import { NotificationCenter } from "@/components/dahomey/app/notification-center"

<NotificationCenter
  notifications={notifications}
  onNotificationsChange={setNotifications}
  onOpen={(n) => n.href && router.push(n.href)}
  viewAllHref="/notifications"
/>`,
    a11y: [
      "La cloche dit le nombre de non-lues dans son nom ; une nouvelle notification est annoncée dans une zone live.",
      "Le panneau est un popover Base UI titré : focus dedans, Échap ferme, le focus revient à la cloche.",
      "Les onglets Toutes et Non lues suivent le motif WAI (flèches gauche et droite) ; Haut et Bas parcourent les notifications.",
      "Une notification non lue le dit en texte ; archiver est un bouton nommé avec son titre.",
      "Sous prefers-reduced-motion, ni balancement ni glissement.",
    ],
    api: [
      { prop: "notifications / defaultNotifications / onNotificationsChange", type: "AppNotification[]", text: "{ id, title, body?, at, read?, kind?, actor?, href? }." },
      { prop: "onOpen", type: "(n) => void", text: "Appelé quand on ouvre une notification, une fois marquée lue." },
      { prop: "viewAllHref", type: "string", text: "Ajoute « Tout voir » en pied." },
      { prop: "side / align", type: "Base UI", default: "\"bottom\" · \"end\"", text: "Où s'ouvre le panneau." },
      { prop: "NotificationList", type: "composant", text: "La liste seule, pour une page de notifications." },
      LOCALE,
    ],
  },
  {
    slug: "setup-checklist",
    section: "accueil",
    title: "Liste de mise en route",
    lead: "Ce qui reste à faire pour bien démarrer : une barre de progression, les étapes faites (rosette), en cours (avec son action), à venir et facultatives (non comptées). Elle dit quand tout est prêt et se masque ; une variante compacte tient sur une ligne.",
    installs: "aucune",
    usage: `import { SetupChecklist } from "@/components/dahomey/app/setup-checklist"

<SetupChecklist
  title="Bien démarrer"
  description="Quatre étapes pour que ton espace soit prêt."
  items={[
    { id: "profil", label: "Compléter ton profil", status: "done" },
    { id: "equipe", label: "Inviter ton équipe", status: "current", action: <Button>Inviter</Button> },
    { id: "domaine", label: "Relier ton domaine", status: "pending" },
  ]}
  onDismiss={() => hide()}
/>`,
    a11y: [
      "La barre est un progressbar avec son nom, son minimum, son maximum et sa valeur.",
      "L'étape en cours porte aria-current=\"step\" ; chaque étape dit son état en texte (« Fait », « À venir »).",
      "Replier est un bouton avec aria-expanded et aria-controls.",
    ],
    api: [
      { prop: "title / description", type: "ReactNode", text: "En tête de la carte." },
      { prop: "items", type: "{ id, label, description?, status, action? }[]", text: "status : \"done\" | \"current\" | \"pending\" | \"optional\" ; action se montre sur l'étape en cours." },
      { prop: "compact", type: "boolean", text: "Une ligne : titre, compteur, barre, action." },
      { prop: "onDismiss", type: "() => void", text: "Montre « Masquer » une fois tout fait." },
      { prop: "collapsible / defaultOpen", type: "boolean", text: "La liste se replie sous son en-tête." },
      { prop: "labels", type: "Partial<SetupChecklistLabels>", text: "Les textes, pour une autre langue." },
    ],
  },
  {
    slug: "onboarding-steps",
    section: "accueil",
    title: "Étapes d'accueil",
    lead: "Les étapes d'une mise en route : des bulles numérotées reliées par un trait qui se remplit, les étapes faites en rosettes, une ligne de segments quand c'est étroit. OnboardingFlow les parcourt avec Retour, Continuer et Passer, un glissement dans le sens de la marche, et une position à garder pour reprendre.",
    installs: "motion",
    usage: `import { OnboardingFlow } from "@/components/dahomey/app/onboarding-steps"

<OnboardingFlow
  defaultStep={saved.step}
  defaultCompleted={saved.done}
  onStepChange={(step) => save({ step })}
  onFinish={() => router.push("/")}
  steps={[
    { id: "espace", label: "Espace", title: "Nomme ton espace", content: <WorkspaceForm /> },
    { id: "equipe", label: "Équipe", title: "Invite ton équipe", optional: true, content: <Invite /> },
  ]}
/>`,
    a11y: [
      "Les étapes sont une navigation nommée ; chaque marque dit son nom, sa position et son état (« Équipe, étape 2 sur 4, en cours »).",
      "L'étape affichée porte aria-current=\"step\" ; une étape à venir n'est pas un bouton.",
      "Après chaque changement, le focus va au titre de la nouvelle étape : un lecteur d'écran repart de là.",
      "Sous prefers-reduced-motion, ni glissement ni remplissage animé.",
    ],
    api: [
      { prop: "OnboardingSteps", type: "{ steps, statuses, viewing?, onStepClick?, compactBelow? }", text: "L'indicateur seul, piloté par toi." },
      { prop: "steps (flow)", type: "{ id, label, title, description?, content, optional?, canContinue? }[]", text: "Les écrans ; canContinue=false bloque Continuer." },
      { prop: "step / defaultStep / onStepChange", type: "number", text: "L'étape affichée ; defaultStep pour reprendre." },
      { prop: "completed / defaultCompleted / onCompletedChange", type: "string[]", text: "Les étapes faites (une étape passée ne l'est pas)." },
      { prop: "onFinish", type: "() => void", text: "Terminer, sur la dernière étape." },
    ],
  },
  {
    slug: "otp-input",
    section: "accueil",
    title: "Code à usage unique",
    lead: "Un code à usage unique sur un seul vrai champ sous les cases : le collage, le remplissage automatique du SMS et les lecteurs d'écran ne voient qu'un champ. Les chiffres sautent en place, le cadre glisse de case en case, un code refusé tremble une fois.",
    installs: "motion",
    usage: `import { OtpInput } from "@/components/dahomey/app/otp-input"

<OtpInput
  label="Code reçu par SMS"
  value={code}
  onValueChange={setCode}
  onComplete={(code) => verify(code)}
  invalid={refused}
/>`,
    a11y: [
      "Un seul input, avec autocomplete=\"one-time-code\" et inputMode numérique : clavier chiffré, code du SMS proposé, collage d'un coup.",
      "Le nom du champ est obligatoire (label) ; aria-invalid quand le code est refusé, describedBy pour l'aide ou l'erreur.",
      "Les cases sont décoratives (aria-hidden) : le lecteur d'écran lit la valeur du champ.",
      "Sous prefers-reduced-motion, ni ressort, ni glissement, ni tremblement.",
    ],
    api: [
      { prop: "label", type: "string", text: "Le nom accessible du champ." },
      { prop: "value / defaultValue / onValueChange", type: "string", text: "Le code, contrôlé ou non." },
      { prop: "onComplete", type: "(code) => void", text: "Appelé quand le dernier caractère arrive." },
      { prop: "length / group", type: "number", default: "6 · 3", text: "Nombre de cases ; un tiret après chaque groupe (0 : aucun)." },
      { prop: "mode", type: "\"numeric\" | \"alphanumeric\"", default: "\"numeric\"", text: "Chiffres seuls, ou lettres et chiffres en minuscules." },
      { prop: "invalid / disabled / autoFocus / name / id / describedBy", type: "divers", text: "Comme un champ de formulaire." },
    ],
  },
  {
    slug: "success-burst",
    section: "accueil",
    title: "Éclat de réussite",
    lead: "La réussite : la rosette Dahomey arrive en tournant, sa coche se dessine, des confettis plats aux couleurs du thème éclatent puis tombent. Rejouable, toujours dite en texte, immobile si l'on réduit les animations.",
    installs: "aucune",
    usage: `import { SuccessBurst } from "@/components/dahomey/app/success-burst"

<SuccessBurst
  title="Ton espace est prêt"
  description="Ton équipe a reçu son invitation."
  playKey={attempt}
  action={<Button>Ouvrir l'espace</Button>}
/>`,
    a11y: [
      "Le titre et la description sont dans une zone role=status : la réussite est toujours dite.",
      "La rosette et les confettis sont décoratifs (aria-hidden).",
      "Sous prefers-reduced-motion, la rosette est simplement là, sans confettis.",
    ],
    api: [
      { prop: "title / description", type: "ReactNode", text: "Ce qui est dit." },
      { prop: "action", type: "ReactNode", text: "Les suites (continuer, revenir)." },
      { prop: "confetti", type: "boolean", default: "true", text: "Les éclats autour de la rosette." },
      { prop: "playKey", type: "string | number", text: "Change-le pour rejouer l'animation." },
      { prop: "size", type: "number", default: "72", text: "La taille de la rosette, en px." },
    ],
  },
];

export const APP_COUNT = APP_ITEMS.length;

export const appHref = (slug: string) => `/coque/${slug}`;
