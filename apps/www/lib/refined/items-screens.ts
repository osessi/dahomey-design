/*
 * The second set of the showcase family: page sections, effects and app screens rebuilt from
 * patterns of earlier sites and apps. Same shape as items.ts, which appends this list to
 * REFINED_ITEMS (items.test.ts checks the whole family against registry-refined.json).
 */
import type { ItemProp } from "@/components/site/item-docs";
import type { RefinedItem } from "@/lib/refined/items";

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const LOCALE: ItemProp = { prop: "locale", type: "\"fr\" | \"en\"", default: "\"fr\"", text: "La langue des textes intégrés." };
const PAUSE_NOTE = "L'animation s'arrête hors de l'écran et dans un onglet caché.";

export const REFINED_SCREEN_ITEMS: RefinedItem[] = [
  /* ---------------------------------------------------------- sections */
  {
    slug: "unit-price-card",
    section: "sections",
    sub: "blocs-tarifs",
    title: "Carte de prix à l'unité",
    lead: "Pour un produit vendu à l'unité (une place, un agent, un site) : le prix d'une unité, une bascule mois ou année qui dit ce que l'année fait gagner, un compteur qui écrit le total, ce que fait une unité, et l'action.",
    origin: "Refait d'après la carte de prix d'une ancienne landing : on y a ajouté le nombre d'unités et son total, l'économie annuelle chiffrée, la rosette pour chaque inclusion et le clavier complet.",
    usage: `import { UnitPriceCard } from "@/components/dahomey/refined/unit-price-card"

<UnitPriceCard
  unit={{ one: "agent", many: "agents" }}
  prices={{ monthly: 4900, annual: 49000 }}   // en centimes
  includes={["Répond jour et nuit", "Prend les rendez-vous"]}
  action={{ label: "Essayer 14 jours", href: "/essai" }}
/>`,
    a11y: [
      "La période est un radiogroup : flèches pour changer, une seule tabulation.",
      "Le nombre est un vrai champ numérique nommé, entouré de deux boutons nommés (« Retirer un », « Ajouter un ») qui se désactivent aux bornes.",
      "Le total et la phrase sur la facturation sont annoncés quand ils changent (aria-live).",
      "Sous prefers-reduced-motion, le prix change sans glisser.",
    ],
    api: [
      { prop: "unit", type: "{ one, many }", text: "Le nom de l'unité au singulier et au pluriel." },
      { prop: "prices", type: "{ monthly, annual }", text: "Le prix d'une unité en unités mineures, pour un mois et pour un an." },
      { prop: "includes", type: "string[]", text: "Ce que fait ou comprend une unité." },
      { prop: "quantity / defaultQuantity / min / max", type: "number", default: "1 / 1 / 50", text: "Le nombre d'unités, contrôlé ou non, et ses bornes." },
      { prop: "defaultCadence", type: "\"monthly\" | \"annual\"", default: "\"monthly\"", text: "La période au départ ; onCadenceChange suit le choix." },
      { prop: "action / badge / currency", type: "{ label, href?, onClick? } / string / string", text: "L'appel à l'action, le mot au-dessus du prix, la devise." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "legal-page",
    section: "sections",
    sub: "ecrans-aide",
    title: "Page légale",
    lead: "Le gabarit des pages légales (conditions, confidentialité, mentions) : une mesure lisible, la date de mise à jour, des sections numérotées et un sommaire qui suit la lecture, à côté du texte ou replié au-dessus.",
    origin: "Refait d'après le gabarit légal d'une ancienne landing : sommaire qui suit la lecture, lien par section, impression propre et numérotation en mono.",
    usage: `import { LegalPage } from "@/components/dahomey/refined/legal-page"

<LegalPage
  title="Conditions générales"
  updatedAt="2026-11-04"
  sections={[{ id: "objet", title: "Objet du service", content: <p>…</p> }]}
/>`,
    a11y: [
      "Le sommaire est une navigation nommée ; l'entrée de la section lue porte aria-current=\"location\".",
      "Un clic dans le sommaire défile jusqu'à la section et y met le focus (titre focalisable) ; immédiat sous prefers-reduced-motion.",
      "Chaque titre a un bouton nommé qui copie le lien de sa section ; la copie est annoncée.",
      "À l'impression, le sommaire et les boutons disparaissent.",
    ],
    api: [
      { prop: "title / updatedAt", type: "string / string", text: "Le titre et la date (ISO) de la dernière modification." },
      { prop: "sections", type: "{ id, title, content }[]", text: "Les sections, dans l'ordre ; id sert d'ancre." },
      { prop: "intro / readingMinutes", type: "ReactNode / number", text: "Le chapeau et le temps de lecture." },
      { prop: "printable", type: "boolean", default: "true", text: "Montre le bouton Imprimer." },
      { prop: "updateHash", type: "boolean", default: "true", text: "Écrit la section dans l'adresse quand on utilise le sommaire." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "feature-carousel",
    section: "sections",
    sub: "blocs-fonctionnalites",
    title: "Visite des fonctionnalités",
    lead: "Une liste de fonctionnalités à côté d'une grande vue. La fonctionnalité choisie ouvre sa description et un filet se remplit sous elle pendant qu'elle joue ; à la fin, la suivante vient.",
    origin: "Recréé de zéro d'après l'idée d'un carrousel de fonctionnalités d'une ancienne landing (code d'origine non repris) : filet de progression, pause réelle, onglets au clavier.",
    usage: `import { FeatureCarousel } from "@/components/dahomey/refined/feature-carousel"

<FeatureCarousel
  features={[
    { id: "ventes", title: "Suivre chaque affaire", description: "…", media: <MockupPipeline … /> },
    { id: "facture", title: "Facturer sans ressaisie", description: "…", media: <img src="…" alt="…" /> },
  ]}
/>`,
    a11y: [
      "Motif onglets : tablist, tab et tabpanel reliés ; flèches, Début et Fin changent de fonctionnalité.",
      "La lecture s'arrête sous le pointeur, au focus clavier, hors de l'écran et dans un onglet caché ; un bouton la met en pause pour de bon.",
      "Sous prefers-reduced-motion, rien ne défile seul et la vue change en fondu.",
    ],
    api: [
      { prop: "features", type: "{ id, title, description, media, meta? }[]", text: "Les fonctionnalités ; media est ce que montre la grande vue." },
      { prop: "duration", type: "number", default: "6000", text: "Le temps par fonctionnalité, en ms." },
      { prop: "autoPlay", type: "boolean", default: "true", text: "Passe seul à la suivante." },
      { prop: "label / pauseLabel / playLabel", type: "string", text: "Le nom de la liste et les textes du bouton de pause." },
      CLASS,
    ],
  },
  {
    slug: "hero-kenburns",
    section: "sections",
    sub: "blocs-heros",
    title: "Héros en diaporama lent",
    lead: "Un héros sur un diaporama de photos : chacune avance et zoome lentement pendant qu'elle reste, jamais deux fois dans le même sens, puis se fond dans la suivante. Le texte est posé sur une plaque pleine, lisible sur n'importe quelle photo, avec le compteur, la légende, les commandes et les chiffres clés.",
    origin: "Refait d'après le héros diaporama d'un ancien site : le voile en dégradé et les pastilles en verre ont laissé la place à une plaque pleine et à une ligne de contrôle.",
    usage: `import { HeroKenBurns } from "@/components/dahomey/refined/hero-kenburns"

<HeroKenBurns
  title="Le lac, la côte et les ateliers"
  slides={[{ src: "/photos/lac.webp", alt: "Maisons sur pilotis", caption: "Ganvié" }]}
  stats={[{ value: "14", label: "circuits" }]}
  actions={<a href="/circuits">Voir les circuits</a>}
/>`,
    a11y: [
      "Un carrousel nommé (aria-roledescription) ; chaque photo est une diapositive nommée « 2 sur 4 », les autres sont masquées aux lecteurs d'écran.",
      "Boutons nommés pour la photo précédente, la suivante et la pause ; le compteur est annoncé quand on change à la main.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, les photos ne bougent plus et ne changent qu'à la main, en fondu.",
    ],
    api: [
      { prop: "slides", type: "{ src, alt, caption?, credit? }[]", text: "Les photos, avec leur texte de remplacement, leur légende et leur crédit." },
      { prop: "title / eyebrow / description", type: "ReactNode / string / ReactNode", text: "Les textes de la plaque." },
      { prop: "actions / stats", type: "ReactNode / { value, label }[]", text: "Tes liens ou boutons, et jusqu'à trois chiffres clés." },
      { prop: "interval", type: "number", default: "7000", text: "Le temps par photo, en ms." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "fact-grid",
    section: "sections",
    sub: "blocs-chiffres",
    title: "Grille de faits",
    lead: "Des faits et des capacités toujours actives : chaque case a son index, un chiffre qui monte une fois à l'arrivée, ce qu'il veut dire et d'où il vient. Ce qui tourne sans interruption porte une petite marque qui bat.",
    origin: "Refait d'après la section « toujours actif » d'un ancien site : la source de chaque chiffre est écrite, les cases sont séparées par des filets et non par des boîtes.",
    usage: `import { FactGrid } from "@/components/dahomey/refined/fact-grid"

<FactGrid
  facts={[
    { value: 99.95, decimals: 2, unit: "%", label: "Disponibilité", source: "Sonde externe", live: true },
    { value: "24 h / 24", label: "Surveillance des accès" },
  ]}
/>`,
    a11y: [
      "Une liste ; chaque chiffre est écrit en entier pour les lecteurs d'écran dès le départ, le compteur animé est masqué.",
      "La marque « En continu » est décorative, son texte est lu.",
      "Sous prefers-reduced-motion, les chiffres s'affichent directement et la marque ne bat plus.",
    ],
    api: [
      { prop: "facts", type: "{ value, label, decimals?, prefix?, unit?, detail?, source?, live? }[]", text: "Les faits ; un nombre monte, un texte s'affiche tel quel." },
      { prop: "columns", type: "2 | 3 | 4", default: "3", text: "Les colonnes en grand ; la grille passe à 2 puis 1." },
      { prop: "liveLabel", type: "string", default: "\"En continu\"", text: "Le mot des cases toujours actives." },
      LOCALE,
      CLASS,
    ],
  },
  /* ------------------------------------------------------------- effets */
  {
    slug: "id-badge",
    section: "effets",
    sub: "an-objets",
    title: "Badge à la sangle",
    lead: "Un badge nominatif pendu à sa sangle : il se prend et se lance, se balance et s'amortit. IdBadgeDrop le fait tomber sous un avatar de la barre du haut, au survol ou au focus, et le renvoie en haut quand on part.",
    origin: "Refait d'après deux badges d'une ancienne app (celui qui tombait de la barre du haut et celui de l'accueil) : un seul badge, dessiné en 2D, sans néon ni canvas, avec des barres de code tirées de son numéro.",
    usage: `import { IdBadge, IdBadgeDrop } from "@/components/dahomey/refined/id-badge"

const awa = { name: "Awa Mensah", role: "Responsable pédagogique", id: "AN-0427" }

<IdBadge person={awa} drop />
<IdBadgeDrop person={awa}><Avatar … /></IdBadgeDrop>`,
    a11y: [
      "Le badge est un groupe nommé et focalisable ; flèches gauche et droite le font balancer, son contenu est du texte lu.",
      "Le déclencheur est un bouton (aria-expanded, aria-controls) : survol à la souris, focus clavier ou clic ; Échap et un clic dehors le referment, focus rendu au déclencheur.",
      "Sous prefers-reduced-motion, le badge apparaît en fondu et ne se balance pas.",
    ],
    api: [
      { prop: "person", type: "{ name, role, id, org?, photo?, validUntil?, facts? }", text: "Ce que porte le badge." },
      { prop: "drop", type: "boolean", default: "false", text: "IdBadge : tombe d'en haut la première fois qu'il entre dans l'écran." },
      { prop: "strap / label", type: "boolean / string", text: "IdBadge : dessine la sangle ; le nom accessible du badge." },
      { prop: "align / grace", type: "\"start\" | \"center\" | \"end\" / number", default: "\"start\" / 280", text: "IdBadgeDrop : l'alignement sous le déclencheur, le délai avant de remonter." },
      { prop: "children / badgeChildren", type: "ReactNode", text: "IdBadgeDrop : ce que montre le déclencheur, ce qu'on ajoute dans le badge." },
      CLASS,
    ],
  },
  {
    slug: "text-outline-reveal",
    section: "effets",
    sub: "an-survol",
    title: "Mot en contour révélé",
    lead: "Un grand mot dessiné en contour. Le contour se trace une fois, puis un disque plein suit le pointeur et remplit les lettres dessous, la couleur du thème sur son bord.",
    origin: "Recréé de zéro d'après l'effet de texte au survol d'une ancienne landing (code d'origine non repris) : un disque net au lieu d'un halo, et le focus clavier qui remplit tout le mot.",
    usage: `import { TextOutlineReveal } from "@/components/dahomey/refined/text-outline-reveal"

<TextOutlineReveal text="Dahomey" href="/" />`,
    a11y: [
      "Le dessin est une image nommée par le mot lui-même.",
      "Avec href, c'est un lien : le focus clavier remplit tout le mot et montre l'anneau de focus.",
      "Sous prefers-reduced-motion, le contour est là d'emblée et le disque suit sans glisser.",
    ],
    api: [
      { prop: "text", type: "string", text: "Le mot ; court de préférence." },
      { prop: "href", type: "string", text: "En fait un lien." },
      { prop: "radius", type: "number", default: "90", text: "Le rayon du disque, en unités du dessin." },
      CLASS,
    ],
  },
  {
    slug: "connector-beams",
    section: "effets",
    sub: "blocs-integrations",
    title: "Liens entre blocs",
    lead: "Des lignes qui relient les blocs d'un schéma : marque chaque bloc de data-node, liste les liens, et les lignes se mesurent sur la page et se redessinent quand tout bouge. Une courte impulsion parcourt chaque filet ; pointer ou focaliser un bloc allume ses liens.",
    origin: "Refait d'après les faisceaux animés d'un ancien site : un filet plein et une impulsion courte au lieu du dégradé, des étiquettes sur les lignes, et les liens d'un bloc qui s'allument au focus.",
    usage: `import { ConnectorBeams } from "@/components/dahomey/refined/connector-beams"

<ConnectorBeams links={[{ from: "agenda", to: "hub" }, { from: "hub", to: "crm", label: "webhook" }]}>
  <div data-node="agenda">Agenda</div>
  <div data-node="hub">Relances</div>
  <div data-node="crm">Clients</div>
</ConnectorBeams>`,
    a11y: [
      "Les lignes sont décoratives (aria-hidden) : dis ce que le schéma signifie dans les blocs, ou nomme-le avec label.",
      "Rends les blocs focalisables si on doit les parcourir : leur focus allume leurs lignes comme le survol.",
      PAUSE_NOTE,
      "Sous prefers-reduced-motion, il n'y a plus d'impulsion, seulement les filets.",
    ],
    api: [
      { prop: "links", type: "{ from, to, reverse?, label? }[]", text: "Les liens entre data-node ; reverse fait courir l'impulsion à l'envers." },
      { prop: "duration", type: "number", default: "2.6", text: "Le temps d'un trajet d'impulsion, en secondes." },
      { prop: "curvature", type: "number", default: "0.55", text: "0 pour des lignes droites, 1 pour des courbes profondes." },
      { prop: "label", type: "string", text: "Le nom du schéma ; il devient un groupe." },
      CLASS,
    ],
  },
  {
    slug: "bounce-loader",
    section: "effets",
    sub: "ch-interface",
    title: "Chargement à rebonds",
    lead: "Des balles lâchées sur un trait qui rebondissent comme de vraies balles : chaque rebond garde une part de la vitesse, raccourcit et s'accélère, la balle s'écrase au contact. Plusieurs balles tombent l'une après l'autre, comme une vague.",
    origin: "Refait d'après le chargeur à vague d'une ancienne app : le mouvement est calculé une fois (sans physique à chaque image), teinté par le thème, avec un sol à repères.",
    usage: `import { BounceLoader } from "@/components/dahomey/refined/bounce-loader"

<BounceLoader label="Chargement des cours" />
<BounceLoader balls={1} height={80} size={14} restitution={0.6} />`,
    a11y: [
      "Un role=\"status\" avec son libellé, lu une fois ; les balles sont décoratives.",
      "showLabel écrit aussi le libellé sous le trait.",
      "Sous prefers-reduced-motion, les balles restent posées sur le trait.",
    ],
    api: [
      { prop: "balls", type: "number", default: "5", text: "Le nombre de balles, de 1 à 9." },
      { prop: "height / size", type: "number", default: "56 / 10", text: "La hauteur de chute et le diamètre, en px." },
      { prop: "restitution", type: "number", default: "0.58", text: "La part de vitesse gardée à chaque rebond, de 0,1 à 0,9." },
      { prop: "duration", type: "number", default: "1800", text: "Une boucle, en ms." },
      { prop: "label / showLabel", type: "string / boolean", default: "\"Chargement\" / false", text: "Le libellé et son affichage." },
      CLASS,
    ],
  },
  /* -------------------------------------------------------------- écrans */
  {
    slug: "event-timeline",
    section: "ecrans",
    sub: "a-chronologies",
    title: "Journal d'évènements",
    lead: "Une frise d'évènements groupés par jour (aujourd'hui, hier, puis la date) : un rail avec une marque par évènement à la couleur de son type, l'heure en mono, qui l'a fait, et des détails qui s'ouvrent sur place. Des puces filtrent par type ; les nouveaux arrivent en haut.",
    origin: "Refait d'après la page de chronologie d'une ancienne app : groupement par jour, filtres avec comptes, détails dépliables et arrivée animée des nouveaux.",
    usage: `import { EventTimeline } from "@/components/dahomey/refined/event-timeline"

<EventTimeline
  types={{ paiement: { label: "Paiements", color: "var(--primary)" } }}
  events={[{ id: "1", at: "2026-12-18T09:42", type: "paiement", title: "Virement reçu", meta: "+1 450 €" }]}
/>`,
    a11y: [
      "Les filtres sont des boutons à bascule (aria-pressed) avec le compte de chaque type ; le nombre d'évènements affichés est annoncé.",
      "Une ligne avec détails est un bouton disclosure (aria-expanded, aria-controls) ; l'heure est un vrai élément time.",
      "Sous prefers-reduced-motion, les nouveaux évènements apparaissent en fondu, sans glisser.",
    ],
    api: [
      { prop: "events", type: "{ id, at, type, title, actor?, detail?, meta? }[]", text: "Les évènements, dans n'importe quel ordre." },
      { prop: "types", type: "Record<string, { label, color? }>", text: "Les types, leur nom et leur couleur de thème." },
      { prop: "now", type: "Date | number", default: "Date.now()", text: "Le moment d'où l'on compte « aujourd'hui »." },
      { prop: "label", type: "string", default: "\"Journal\"", text: "Le nom de la région." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "directory-search",
    section: "ecrans",
    sub: "d-tableaux",
    title: "Annuaire avec recherche",
    lead: "Un annuaire : un champ qui cherche chaque mot dans les noms, métiers, lieux et étiquettes (sans tenir compte des accents) et surligne ce qu'il trouve, des puces par groupe avec leurs comptes, un filtre par étiquette, et l'export en CSV de ce qui est affiché.",
    origin: "Refait d'après l'annuaire d'une ancienne app : recherche sans accents, surlignage, facettes comptées et export qui suit exactement les filtres.",
    usage: `import { DirectorySearch } from "@/components/dahomey/refined/directory-search"

<DirectorySearch
  groupLabel="Département"
  entries={[{ id: "1", name: "Élodie Hounkpè", role: "Formatrice", city: "Cotonou", group: "Littoral", tags: ["Paie"] }]}
/>`,
    a11y: [
      "Le champ de recherche et le filtre d'étiquette sont nommés ; le bouton d'effacement aussi, et il rend le focus au champ.",
      "Les groupes sont des boutons à bascule (aria-pressed) ; le nombre de fiches trouvées est annoncé à chaque frappe.",
      "L'export est annoncé (« 8 fiches exportées ») ; les liens d'e-mail sont nommés avec la personne.",
    ],
    api: [
      { prop: "entries", type: "{ id, name, role, org?, city?, group?, tags?, email?, phone?, href? }[]", text: "Les fiches." },
      { prop: "groupLabel", type: "string", default: "\"Région\"", text: "Le nom de la facette group." },
      { prop: "fileName", type: "string", default: "\"annuaire.csv\"", text: "Le nom du fichier exporté (CSV UTF-8 avec BOM)." },
      { prop: "onExport", type: "(csv, rows) => void | false", text: "Reçoit le CSV ; renvoie false pour ne pas télécharger." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "einvoice-viewer",
    section: "ecrans",
    sub: "co-factures",
    title: "Lecteur de facture électronique",
    lead: "La lecture d'une facture électronique (Factur-X, EN 16931) : la facture telle qu'on la lit, ses données structurées en extrait XML, et les contrôles qu'on fait avant de la saisir (totaux, dates, SIREN, clés de TVA, IBAN), chacun avec la rosette quand il passe.",
    origin: "Refait d'après la vue Factur-X d'une ancienne app : ventilation de la TVA taux par taux en centimes entiers, contrôles calculés (Luhn, clé de TVA, IBAN) et extrait XML lisible.",
    usage: `import { EInvoiceViewer } from "@/components/dahomey/refined/einvoice-viewer"

<EInvoiceViewer
  invoice={{
    number: "F-2026-0142", issuedAt: "2026-12-02", dueAt: "2027-01-01",
    seller: { name: "Atelier Nima SAS", address: "…", siren: "732829320", vatId: "FR44732829320" },
    buyer: { name: "Pharmacie du Port", address: "…" },
    lines: [{ label: "Formation", quantity: 2, unit: 65000, vat: 20 }],
  }}
/>`,
    a11y: [
      "Trois onglets (tablist, tab, tabpanel) : flèches, Début et Fin ; le compte des contrôles passés est dans l'onglet.",
      "Les lignes et la TVA sont de vraies tables à en-têtes ; l'extrait XML est focalisable pour défiler au clavier.",
      "Chaque contrôle dit « Conforme » ou « À corriger » en texte, pas seulement par la marque.",
    ],
    api: [
      { prop: "invoice", type: "EInvoice", text: "number, issuedAt, dueAt, seller, buyer, lines ({ label, quantity, unit, vat, code? }), iban?, declared?, note?, currency?." },
      { prop: "invoice.declared", type: "{ net, vat, gross }", text: "Les totaux lus dans le fichier, comparés à ceux des lignes." },
      { prop: "invoice.seller / buyer", type: "{ name, address, siren?, vatId? }", text: "Les parties ; SIREN et TVA sont contrôlés." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "invoice-history",
    section: "ecrans",
    sub: "co-factures",
    title: "Historique de facturation",
    lead: "Les factures d'un compte par année, les plus récentes d'abord : leur marque d'état (la rosette quand elle est payée), leur montant et leur téléchargement ; au-dessus, ce qui a été payé sur la période et ce qui reste dû.",
    origin: "Recréé de zéro d'après l'historique de facturation d'une ancienne app (code d'origine non repris) : vraie table en grand, cartes à deux lignes en petit, tri par date.",
    usage: `import { InvoiceHistory } from "@/components/dahomey/refined/invoice-history"

<InvoiceHistory
  invoices={[{ id: "1", number: "F-2026-012", date: "2026-12-01", amount: 14700, status: "paid", href: "/factures/12.pdf" }]}
/>`,
    a11y: [
      "Une vraie table ; l'en-tête de date est un bouton de tri et porte aria-sort.",
      "Chaque téléchargement est nommé avec le numéro de la facture ; l'état est écrit, pas seulement marqué.",
      "Les années sont des boutons à bascule (aria-pressed).",
    ],
    api: [
      { prop: "invoices", type: "{ id, number, date, amount, status, description?, href? }[]", text: "Les factures ; amount en unités mineures, status paid, open, failed ou refunded." },
      { prop: "onDownload", type: "(invoice) => void", text: "Pour les factures sans href." },
      { prop: "currency / title", type: "string", default: "\"EUR\"", text: "La devise et le titre." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "payment-failure",
    section: "ecrans",
    sub: "co-abonnements",
    title: "Paiement refusé",
    lead: "Ce que voit un client quand le paiement de son abonnement ne passe pas : quel paiement, le motif de la banque en clair, la carte enregistrée, les tentatives faites et la prochaine sur un rail qui finit à la date de suspension, et deux actions : changer de carte ou réessayer.",
    origin: "Recréé de zéro d'après la carte d'échec de paiement d'une ancienne app (code d'origine non repris) : surface neutre, une seule marque dans la couleur d'alerte, tentatives et suspension datées.",
    usage: `import { PaymentFailure } from "@/components/dahomey/refined/payment-failure"

<PaymentFailure
  amount={14700} plan="l'offre Équipe" failedAt="2026-12-01" reason="carte expirée"
  attempts={[{ at: "2026-12-01", result: "failed" }, { at: "2026-12-21", result: "pending" }]}
  suspendAt="2026-12-28"
  onRetry={async () => (await api.retry()).ok}
  onUpdateCard={openCardForm}
/>`,
    a11y: [
      "Une section titrée ; les tentatives sont une liste ordonnée avec leur date et leur résultat en texte.",
      "« Réessayer » porte aria-busy pendant la tentative ; le refus ou l'acceptation est annoncé (role=\"status\").",
      "Sous prefers-reduced-motion, l'indicateur d'attente ne tourne pas.",
    ],
    api: [
      { prop: "amount / currency / plan", type: "number / string / string", text: "Le montant en unités mineures, la devise, ce qu'il paie." },
      { prop: "failedAt / reason / card", type: "string / string / { brand, last4, expires }", text: "La date de l'échec, le motif en clair, la carte enregistrée." },
      { prop: "attempts / suspendAt / now", type: "{ at, result }[] / string / Date | number", text: "Les tentatives (failed, pending, paid) et la date de suspension." },
      { prop: "onRetry / onUpdateCard", type: "() => Promise<boolean> / () => void", text: "Les deux actions ; onRetry renvoie true si le paiement passe." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "file-preview",
    section: "ecrans",
    sub: "doc-documents",
    title: "Aperçu de fichier",
    lead: "L'aperçu d'un fichier dans une fenêtre : nom, type, taille et date dans la barre ; images qui s'agrandissent et se parcourent ; PDF dans le lecteur du navigateur ; texte, audio et vidéo sur place ; le reste en carte avec son téléchargement. FileGallery ajoute la grille de vignettes.",
    origin: "Refait d'après la fenêtre d'aperçu de fichiers d'une ancienne app (et ses doublons) : une seule fenêtre pour tous les types, sur l'élément dialog natif.",
    usage: `import { FileGallery, FilePreview } from "@/components/dahomey/refined/file-preview"

<FileGallery files={[{ id: "1", name: "plan.pdf", src: "/docs/plan.pdf", size: 48200 }]} />

// ou ta propre liste :
<FilePreview files={files} index={i} open={open} onIndexChange={setI} onClose={() => setOpen(false)} />`,
    a11y: [
      "Un dialog modal natif, nommé par le nom du fichier : la page derrière est inerte, Échap ferme et le focus revient à la vignette.",
      "Flèches gauche et droite passent au fichier précédent ou suivant ; + et − agrandissent une image, la zone d'image défile au clavier.",
      "Tous les boutons sont nommés (fermer, télécharger, agrandir, réduire, précédent, suivant) ; le PDF est un cadre nommé.",
    ],
    api: [
      { prop: "files", type: "{ id, name, src, type?, size?, updatedAt?, text?, alt? }[]", text: "Les fichiers ; text pour un fichier texte, alt pour une image." },
      { prop: "index / onIndexChange", type: "number / (i) => void", text: "FilePreview : le fichier montré." },
      { prop: "open / onClose", type: "boolean / () => void", text: "FilePreview : l'ouverture de la fenêtre." },
      { prop: "label", type: "string", text: "FileGallery : le nom de la grille." },
      LOCALE,
    ],
  },
  {
    slug: "support-launcher",
    section: "ecrans",
    sub: "ecrans-aide",
    title: "Lanceur d'aide",
    lead: "Un bouton rond dans un coin, avec son compte de messages non lus, qui ouvre un panneau à deux onglets : la conversation avec l'équipe (qui est là, le délai de réponse, la saisie) et les articles d'aide avec leur recherche.",
    origin: "Refait d'après le lanceur de chat d'une ancienne app, qui masquait la bulle d'un service tiers : ici le panneau est à toi, branché sur n'importe quel service par onSend et messages.",
    usage: `import { SupportLauncher } from "@/components/dahomey/refined/support-launcher"

<SupportLauncher
  messages={messages}
  onSend={(text) => chat.send(text)}
  unread={2}
  team={["Awa Mensah", "Koffi Agbodjan"]}
  articles={[{ id: "1", title: "Changer de carte", href: "/aide/carte" }]}
/>`,
    a11y: [
      "Le bouton dit son état et le nombre de non-lus (aria-expanded, aria-controls) ; le panneau est un dialog non modal nommé.",
      "Échap ferme et rend le focus au bouton ; à l'ouverture, le focus va dans la saisie ou dans la recherche.",
      "Entrée envoie, Maj+Entrée va à la ligne ; les nouveaux messages sont annoncés (aria-live).",
      "Onglets au clavier (flèches gauche et droite).",
    ],
    api: [
      { prop: "messages / onSend", type: "{ id, from, text, at, author? }[] / (text) => void | Promise", text: "La conversation et l'envoi ; from vaut me ou team." },
      { prop: "articles", type: "{ id, title, summary?, href }[]", text: "Les articles d'aide." },
      { prop: "team / replyTime / greeting", type: "string[] / string / ReactNode", text: "L'équipe affichée, le délai de réponse, le titre du panneau." },
      { prop: "unread", type: "number", default: "0", text: "Les messages non lus, sur le bouton." },
      { prop: "position", type: "\"fixed\" | \"absolute\"", default: "\"fixed\"", text: "Fixé à la fenêtre, ou dans un conteneur positionné." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "review-board",
    section: "ecrans",
    sub: "ia-validation",
    title: "Tri de propositions",
    lead: "Une pile de propositions à trier une par une : la carte du dessus, deux actions (retenir, écarter) qui l'envoient à droite ou à gauche, l'annulation, et les deux piles qui se remplissent à côté. Pour valider ce qu'un assistant a préparé dans la semaine.",
    origin: "Refait d'après le tableau de propositions hebdomadaires d'une ancienne app : une carte à la fois, raccourcis clavier, annulation et choix annoncés.",
    usage: `import { ReviewBoard } from "@/components/dahomey/refined/review-board"

<ReviewBoard
  items={[{ id: "1", meta: "Maths · 4e", title: "Fractions", body: "Trois questions guidées…" }]}
  onDone={(decisions) => save(decisions)}
/>`,
    a11y: [
      "La pile est un groupe focalisable et décrit : R, K ou flèche droite retient, E, D ou flèche gauche écarte, Z annule.",
      "Chaque choix et chaque annulation sont annoncés (role=\"status\") ; les deux piles sont des régions nommées avec leur compte.",
      "Sous prefers-reduced-motion, la carte part en fondu au lieu de glisser.",
    ],
    api: [
      { prop: "items", type: "{ id, title, body, meta?, tags? }[]", text: "Les propositions, dans l'ordre." },
      { prop: "onChange", type: "(decisions) => void", text: "Toutes les décisions, après chaque changement." },
      { prop: "onDone", type: "(decisions) => void", text: "Quand la dernière carte est triée." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "voice-picker",
    section: "ecrans",
    sub: "ia-voix",
    title: "Choix de voix",
    lead: "Le choix de la voix d'un agent vocal : chaque voix est une carte avec son nom, sa langue et son caractère, un bouton pour l'écouter et le choix lui-même. Un seul extrait joue à la fois ; un anneau se remplit pendant l'écoute.",
    origin: "Refait d'après les réglages d'un ancien agent vocal : écoute exclusive (en lancer une arrête l'autre), arrêt quand on quitte la page, anneau de lecture.",
    usage: `import { VoicePicker } from "@/components/dahomey/refined/voice-picker"

<VoicePicker
  voices={[{ id: "claire", name: "Claire", language: "Français · France", traits: ["posée"], sample: "/voix/claire.mp3" }]}
  onValueChange={(id) => save({ voice: id })}
/>`,
    a11y: [
      "Motif radiogroup : flèches pour changer de voix, une seule tabulation ; chaque radio est nommé avec la langue et le caractère.",
      "Le bouton d'écoute est un bouton à bascule nommé (« Écouter Claire », aria-pressed) ; la lecture et l'arrêt sont annoncés.",
      "Sous prefers-reduced-motion, les barres restent immobiles ; l'anneau suit toujours la lecture.",
    ],
    api: [
      { prop: "voices", type: "{ id, name, language, traits?, sample? }[]", text: "Les voix et leur extrait." },
      { prop: "value / defaultValue / onValueChange", type: "string / string / (id) => void", text: "La voix choisie, contrôlée ou non." },
      { prop: "label", type: "string", default: "\"Voix de l'agent\"", text: "Le nom du groupe." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "image-annotations",
    section: "ecrans",
    sub: "m-images",
    title: "Image annotée",
    lead: "Une photo lue par une analyse : des cadres par catégorie sur l'image, une légende dont les puces montrent ou cachent chaque catégorie avec son compte, et la liste des zones à côté. Pointer un cadre allume sa ligne et inversement ; en choisir un ouvre son détail.",
    origin: "Refait d'après la page d'analyse photo d'une ancienne app : catégories aux couleurs du thème, liste et image liées, confiance en clair.",
    usage: `import { ImageAnnotations } from "@/components/dahomey/refined/image-annotations"

<ImageAnnotations
  src="/photos/maison.webp" alt="Maison sur pilotis"
  categories={{ toiture: { label: "Toiture", color: "var(--brand-2)" } }}
  annotations={[{ id: "1", label: "Toit de chaume", category: "toiture", box: { x: 1, y: 1, w: 76, h: 16 }, confidence: 0.97 }]}
/>`,
    a11y: [
      "Chaque cadre est un bouton nommé (zone et catégorie) posé sur l'image ; la liste propose les mêmes zones, dans l'ordre.",
      "Les catégories sont des boutons à bascule (aria-pressed) avec leur compte ; le nombre de zones affichées est annoncé.",
      "Le détail de la zone choisie est annoncé (aria-live) ; l'image garde son texte de remplacement.",
    ],
    api: [
      { prop: "src / alt", type: "string", text: "L'image et son texte de remplacement." },
      { prop: "annotations", type: "{ id, label, category, box: { x, y, w, h }, confidence?, note? }[]", text: "Les zones, en pourcentage de l'image." },
      { prop: "categories", type: "Record<string, { label, color }>", text: "Les catégories et leur couleur de thème." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "document-registry",
    section: "ecrans",
    sub: "doc-documents",
    title: "Registre de documents",
    lead: "Le registre des documents qu'une structure doit tenir (attestations, assurances, certificats) : l'état de chacun est calculé d'après ses dates, une barre montre la santé du registre et des puces la filtrent, les plus urgents d'abord. Chaque ligne ouvre ses versions précédentes.",
    origin: "Refait d'après le registre de documents d'une ancienne app : états calculés (à jour, expire bientôt, expiré, manquant, sans échéance), barre de santé et historique des versions.",
    usage: `import { DocumentRegistry } from "@/components/dahomey/refined/document-registry"

<DocumentRegistry
  warnDays={30}
  onUpload={(doc) => openUpload(doc)}
  documents={[{ id: "1", name: "Attestation d'assurance", category: "Assurance", filedAt: "2025-12-10", expiresAt: "2026-12-31" }]}
/>`,
    a11y: [
      "Les états sont écrits en texte à côté de leur marque ; la barre de santé est décorative, les puces disent la même chose avec leurs comptes.",
      "Les puces sont des boutons à bascule (aria-pressed) ; les versions s'ouvrent par un bouton disclosure nommé avec le document.",
      "Le bouton de dépôt est nommé avec le document (« Déposer une nouvelle version de … »).",
    ],
    api: [
      { prop: "documents", type: "{ id, name, category, owner?, filedAt?, expiresAt?, version?, history?, href? }[]", text: "Les documents ; sans filedAt, il est manquant ; sans expiresAt, sans échéance." },
      { prop: "warnDays", type: "number", default: "30", text: "Les jours avant échéance où un document « expire bientôt »." },
      { prop: "now / onUpload / title", type: "Date | number / (doc) => void / string", text: "Le moment de référence, le dépôt d'une version, le titre." },
      LOCALE,
      CLASS,
    ],
  },
];
