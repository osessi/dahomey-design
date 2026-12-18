/*
 * The marketing sections (« Sections marketing »): one entry per registry item of
 * registry-sections.json, with its French copy, its API, its accessibility notes and the usage
 * sub-section it is filed in. items.test.ts checks this list against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type SectionGroup = "heros" | "parcours" | "integrations" | "tarifs" | "echanges" | "confiance";

export const SECTION_GROUPS: { id: SectionGroup; label: string }[] = [
  { id: "heros", label: "Héros" },
  { id: "parcours", label: "Parcours" },
  { id: "integrations", label: "Intégrations" },
  { id: "tarifs", label: "Tarifs et simulateurs" },
  { id: "echanges", label: "Questions et contact" },
  { id: "confiance", label: "Confiance" },
];

export type SectionItem = {
  slug: string;
  group: SectionGroup;
  /** The usage sub-section (lib/usage/taxonomy.json) the item is filed in. */
  sub: string;
  title: string;
  lead: string;
  /** Where the code comes from, for the item page. */
  origin: string;
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes du conteneur." };

export const SECTION_ITEMS: SectionItem[] = [
  {
    slug: "hero-prompt",
    group: "heros",
    sub: "blocs-heros",
    title: "Héros à invite",
    lead: "Le seul appel à l'action du héros : une demande tapée, choisie parmi des exemples ou dictée en note vocale, un site facultatif, puis l'aperçu que vous préparez, et une étape e-mail si vous le voulez.",
    origin: "Repris d'un site produit de l'auteur et rendu générique : l'aperçu vient de votre fonction, plus d'une route d'API figée.",
    usage: `import { HeroPrompt } from "@/components/dahomey/sections/hero-prompt"

<HeroPrompt
  label="De quoi avez-vous besoin ?"
  examples={["Un tableau de bord", "Une page de tarifs"]}
  onPreview={async ({ brief }, signal) => {
    const res = await fetch("/api/apercu", { method: "POST", body: JSON.stringify({ brief }), signal })
    if (!res.ok) throw new Error()
    return res.json()
  }}
  renderPreview={(plan) => <Plan plan={plan} />}
/>`,
    a11y: [
      "Un vrai formulaire : Entrée envoie, Maj+Entrée va à la ligne ; les exemples sont des boutons à état pressé.",
      "À chaque étape (aperçu, e-mail, fin), le focus passe au titre ou au champ de l'étape ; les étapes de chargement sont annoncées (aria-live).",
      "Erreurs de saisie en rôle alert, reliées au champ ; un échec de l'aperçu le dit et propose de réessayer.",
      "La note vocale demande le micro au clic seulement, s'annule ou se termine par deux boutons nommés, et reste dans le navigateur sauf si votre onPreview l'envoie.",
    ],
    api: [
      { prop: "label", type: "string", text: "La question posée : nom accessible et texte d'exemple. Obligatoire." },
      { prop: "onPreview", type: "(request, signal) => Promise<T>", text: "Prépare l'aperçu à partir de { brief, site, voice }. Rejetez pour afficher l'échec. Obligatoire." },
      { prop: "renderPreview", type: "(result: T, request) => ReactNode", text: "Dessine l'aperçu. Obligatoire." },
      { prop: "examples", type: "string[]", text: "Demandes cliquables sous la boîte." },
      { prop: "stages", type: "string[]", default: "3 étapes", text: "Lignes affichées l'une après l'autre pendant le chargement." },
      { prop: "withSite", type: "boolean", default: "true", text: "Le champ du site dans la rangée du bas." },
      { prop: "withVoice", type: "boolean", default: "true", text: "Le bouton de note vocale (MediaRecorder)." },
      { prop: "voiceLimit", type: "number", default: "90", text: "Durée maximale de la note, en secondes." },
      { prop: "email", type: "{ cta; title; body?; submit; doneTitle; doneBody?; onSubmit? }", text: "L'étape e-mail après l'aperçu. Sans elle, le parcours s'arrête sur l'aperçu." },
      CLASS,
    ],
  },
  {
    slug: "video-hero",
    group: "heros",
    sub: "blocs-heros",
    title: "Vidéo de héros",
    lead: "Démarre seule, avec le son si le navigateur l'accepte, sinon en muet avec une pastille « Activer le son ». Un clic l'ouvre en plein écran avec le son, « Fermer » la ramène en muet.",
    origin: "Réunit deux lecteurs de l'auteur : la vidéo de héros à pastille de son et la boucle d'aperçu muette. Lecteur natif seulement, sans YouTube ni Vimeo.",
    usage: `import { VideoHero } from "@/components/dahomey/sections/video-hero"

<VideoHero
  src="/video/presentation.mp4"
  poster="/video/presentation.webp"
  title="Présentation en 1 minute"
  duration="1:04"
  captions={{ src: "/video/presentation.vtt" }}
  teaser={6}
/>`,
    a11y: [
      "Toute la vidéo est un bouton nommé « Agrandir la vidéo avec le son : … » ; la pastille de son est un bouton à état pressé.",
      "En plein écran, les commandes natives du lecteur reviennent, et Échap ou « Fermer » ramène la vidéo dans la page.",
      "Les sous-titres WebVTT sont proposés à tous.",
      "Avec « réduire les animations », rien ne démarre seul : l'affiche attend un clic. Hors de l'écran, la vidéo se met en pause.",
    ],
    api: [
      { prop: "src", type: "string", text: "Le fichier vidéo (MP4 ou WebM). Obligatoire." },
      { prop: "poster", type: "string", text: "L'image affichée avant la lecture. Obligatoire." },
      { prop: "title", type: "string", text: "Nomme la vidéo pour les lecteurs d'écran et sur l'affiche. Obligatoire." },
      { prop: "duration", type: "string", text: "« 1:04 », sur l'affiche." },
      { prop: "captions", type: "{ src; lang?; label? }", text: "Sous-titres WebVTT, français par défaut." },
      { prop: "teaser", type: "number", text: "En muet, ne boucle que les premières secondes." },
      CLASS,
    ],
  },
  {
    slug: "journey-figures",
    group: "parcours",
    sub: "blocs-fonctionnalites",
    title: "Figures de parcours",
    lead: "Des figures animées pour une section « comment ça marche » : un tri où les éléments retenus rejoignent le compteur, et un graphe qui grandit anneau par anneau.",
    origin: "Repris des figures de parcours d'un site produit de l'auteur : le cadre, l'horloge en vue et deux figures, rendues génériques. Les portraits sont retirés.",
    usage: `import { FigureFilter, FigureGrowth } from "@/components/dahomey/sections/journey-figures"

<FigureFilter
  caption="Demandes → retenues"
  items={[{ title: "Devis cuisine", meta: "Cotonou", score: "92" }, { title: "Spam", meta: "—", reject: "Hors cible" }]}
  countLabel="Retenues"
/>
<FigureGrowth center="v1" stages={[{ label: "S1", nodes: [{ label: "Titre A" }] }]} />`,
    a11y: [
      "Les figures sont décoratives par défaut (aria-hidden) : le texte de la section porte l'information ; FigureGrowth expose son étape et son total.",
      "Les onglets d'étape de FigureGrowth sont de vrais onglets ; le défilement s'arrête quand la figure est survolée ou qu'un onglet a le focus.",
      "L'horloge ne tourne que figure à l'écran, onglet visible ; avec « réduire les animations », l'état final s'affiche.",
    ],
    api: [
      { prop: "FigureFilter.items", type: "{ title; meta; reject?; score? }[]", text: "Les éléments qui défilent ; reject donne la raison de leur sortie." },
      { prop: "FigureFilter.base / goal", type: "number", text: "Compte de départ, et total visé (dessine la barre)." },
      { prop: "FigureGrowth.stages", type: "{ label; nodes: { label; kept? }[] }[]", text: "Une étape par anneau ; kept: false pour un nœud écarté." },
      { prop: "caption / status / index", type: "string / string / number", text: "La bande de légende : « Fig. 01 · … » et l'état en direct." },
      { prop: "period", type: "number", default: "1300 / 1600", text: "Millisecondes entre deux temps de l'horloge." },
      CLASS,
    ],
  },
  {
    slug: "timeline-pinned",
    group: "parcours",
    sub: "a-chronologies",
    title: "Chronologie épinglée",
    lead: "Des étapes comme des fiches épinglées le long d'un fil pointillé qui se trace à l'arrivée dans la vue ; chaque fiche tombe sur son épingle quand le fil l'atteint.",
    origin: "Recréé de zéro d'après le comportement d'une chronologie dont l'origine du code n'est pas connue : aucune ligne reprise.",
    usage: `import { TimelinePinned } from "@/components/dahomey/sections/timeline-pinned"

<TimelinePinned
  steps={[
    { title: "Appel de cadrage", body: "On fixe le périmètre.", when: "Jour 1" },
    { title: "Maquette", body: "Une première version à commenter.", when: "Semaine 1" },
  ]}
/>`,
    a11y: [
      "Une liste ordonnée nommée ; chaque fiche a son titre de niveau 3.",
      "Le fil et les épingles sont décoratifs.",
      "Avec « réduire les animations », tout est en place d'emblée.",
    ],
    api: [
      { prop: "steps", type: "{ title; body; when? }[]", text: "Les étapes, dans l'ordre. Obligatoire." },
      { prop: "label", type: "string", default: "« Étapes »", text: "Nom accessible de la liste." },
      CLASS,
    ],
  },
  {
    slug: "integrations-wheel",
    group: "integrations",
    sub: "blocs-integrations",
    title: "Roue d'intégrations",
    lead: "Deux anneaux de tuiles en perspective autour de votre marque, qui tournent en sens opposés. Pointer une catégorie de la liste allume ses tuiles et ralentit la roue.",
    origin: "Repris d'un site produit de l'auteur, sans le sol en dégradé ni l'ombre colorée de l'original.",
    usage: `import { IntegrationsShowcase } from "@/components/dahomey/sections/integrations-wheel"

<IntegrationsShowcase
  center={<Logo />}
  categories={[{ id: "crm", label: "CRM", line: "Importe vos listes." }]}
  items={[{ id: "hubspot", label: "HubSpot", category: "crm", icon: <HubSpotIcon /> }]}
/>`,
    a11y: [
      "La roue est une image nommée qui liste ses tuiles ; la liste des catégories porte l'information.",
      "Chaque catégorie est un bouton à état pressé : survol, focus ou clic allument ses tuiles.",
      "La boucle s'arrête hors de l'écran et dans un onglet caché, et ne démarre pas avec « réduire les animations ».",
    ],
    api: [
      { prop: "items", type: "{ id; label; category; icon }[]", text: "Les tuiles, réparties sur les deux anneaux (le plus grand en premier). Obligatoire." },
      { prop: "categories", type: "{ id; label; line?; meta? }[]", text: "La liste à côté de la roue ; meta remplace le compte." },
      { prop: "center", type: "ReactNode", text: "Votre marque, au centre. Obligatoire." },
      { prop: "title", type: "string", text: "Nom accessible de la roue." },
      CLASS,
    ],
  },
  {
    slug: "pricing-estimator",
    group: "tarifs",
    sub: "blocs-tarifs",
    title: "Estimateur de tarif",
    lead: "La taille du marché, la part à atteindre et la durée donnent aussitôt l'équipe et son prix, au mois et à l'année. En option, la comparaison avec une équipe humaine, sourcée et modifiable.",
    origin: "Repris d'un site produit de l'auteur : même arithmétique, prix et hypothèses passés en paramètres.",
    usage: `import { PricingEstimator } from "@/components/dahomey/sections/pricing-estimator"

<PricingEstimator
  config={{ unit: { singular: "agent", plural: "agents" }, capacityPerMonth: 600, monthly: 290, annual: 2900, currency: "EUR" }}
  market={{ noun: "entreprises", initial: 20000 }}
/>`,
    a11y: [
      "Des contrôles natifs : curseurs (flèches, Page préc./suiv., Début, Fin), champ numérique, groupe de boutons radio.",
      "Chaque curseur annonce une valeur lisible (« 20 000 entreprises ») plutôt que sa position.",
      "Le résultat est annoncé une fois que la personne s'arrête, pas à chaque cran.",
    ],
    api: [
      { prop: "config", type: "{ unit; capacityPerMonth; monthly; annual?; currency; locale? }", text: "Ce qui est vendu, ce qu'une unité traite par mois et son prix. Obligatoire." },
      { prop: "market", type: "{ label?; hint?; noun?; min?; max?; initial? }", default: "500 à 200 000", text: "Le marché, sur une échelle logarithmique." },
      { prop: "horizons", type: "number[]", default: "[1, 3, 6, 12]", text: "Les durées proposées, en mois." },
      { prop: "comparison", type: "{ title; capacityLabel; costLabel; capacityPerMonth; monthlyCost; sources? }", text: "Le même volume fait par des personnes ; les deux hypothèses restent modifiables." },
      { prop: "footer", type: "ReactNode", text: "Sous le résultat : une note, un appel à l'action." },
      CLASS,
    ],
  },
  {
    slug: "revenue-calculator",
    group: "tarifs",
    sub: "blocs-simulateurs",
    title: "Calculateur de revenus",
    lead: "Deux moteurs comparés sur douze mois : votre réseau, gratuit mais fini, et l'acquisition payante par canal, coûteuse mais inépuisable. Résiliations comptées, leviers, mois de rentabilité.",
    origin: "Repris d'un site de l'auteur : même modèle, canaux et leviers passés en paramètres.",
    usage: `import { RevenueCalculator } from "@/components/dahomey/sections/revenue-calculator"

<RevenueCalculator
  channels={[{ id: "search", label: "Annonces", costPerVisitor: 2.8, visitorToLead: 12, rampMonths: 1 }]}
  initial={{ network: 300, price: 49, adoption: 15, churn: 3, acquisition: false, channels: [{ id: "search", budget: 500 }], leadToClient: 15, levers: [] }}
/>`,
    a11y: [
      "Curseurs natifs nommés, interrupteur d'acquisition en rôle switch, canaux et leviers en boutons à état pressé.",
      "Chaque barre du graphique est focusable et nommée (« Mois 7 : 2 940 € de revenus, 60 abonnés ») ; la valeur du mois survolé est annoncée.",
      "Le détail par canal est un vrai tableau, défilable sur mobile.",
    ],
    api: [
      { prop: "channels", type: "{ id; label; costPerVisitor; visitorToLead; rampMonths; note? }[]", text: "Les canaux proposés, avec leurs hypothèses. Obligatoire." },
      { prop: "initial", type: "RevenueInput", text: "Le réseau, le prix, l'adoption, les résiliations, l'acquisition et ses canaux. Obligatoire." },
      { prop: "levers", type: "{ id; label; detail; effects }[]", text: "Leviers qui multiplient les taux (prix, adoption, conversion, résiliations)." },
      { prop: "currency / locale", type: "string", default: "EUR / fr-FR", text: "Monnaie et format des nombres." },
      { prop: "offer", type: "ReactNode", text: "Ce qu'achète un abonné, sous le réseau." },
      CLASS,
    ],
  },
  {
    slug: "faq-chat",
    group: "echanges",
    sub: "blocs-faq",
    title: "FAQ en conversation",
    lead: "Les questions fréquentes comme une conversation : la question choisie monte, l'assistant tape un instant, la réponse s'écrit mot à mot. Une fois tout demandé, un lien vers une personne.",
    origin: "Réunit deux FAQ en conversation de l'auteur, sans habillage de messagerie de marque : le fil, et les réponses tapées.",
    usage: `import { FaqChat } from "@/components/dahomey/sections/faq-chat"

<FaqChat
  name="Assistant"
  items={[{ question: "Est-ce gratuit ?", answer: "Oui, sous licence MIT." }]}
  contact={{ label: "Une autre question ? Écrivez-nous", href: "#contact" }}
/>`,
    a11y: [
      "Le fil est un journal (role=log) ; chaque réponse est lue une fois complète, par une zone live polie.",
      "Les questions sont des boutons ; ils sont désactivés pendant qu'une réponse s'écrit.",
      "Avec « réduire les animations », la réponse s'affiche d'un coup.",
    ],
    api: [
      { prop: "items", type: "{ question; answer }[]", text: "Les questions et leurs réponses. Obligatoire." },
      { prop: "name / status", type: "string", text: "Le nom de l'assistant et la ligne sous lui." },
      { prop: "greeting", type: "string", text: "Le premier message." },
      { prop: "avatar", type: "ReactNode", default: "le losange", text: "L'image de l'assistant : un logo, un avatar." },
      { prop: "contact", type: "{ label; href? ; onClick? }", text: "Affiché quand toutes les questions sont posées." },
      CLASS,
    ],
  },
  {
    slug: "contact-dialog",
    group: "echanges",
    sub: "blocs-contact",
    title: "Fenêtre de contact",
    lead: "Un formulaire de contact dans une vraie fenêtre modale, ouverte par tout lien #contact. Motifs en pastilles, compteur, piège à robots ; « envoyé » seulement quand votre envoi réussit.",
    origin: "Repris d'un site produit de l'auteur : l'envoi passe par votre fonction, sans route ni anti-robot imposés.",
    usage: `import { ContactDialog } from "@/components/dahomey/sections/contact-dialog"

<ContactDialog
  onSubmit={async (values, meta) => {
    const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify({ ...values, ...meta }) })
    if (!res.ok) throw new Error()
  }}
/>
<a href="#contact">Nous écrire</a>`,
    a11y: [
      "Une <dialog> native : la page derrière est inerte, le focus reste dedans, Échap et le fond la ferment, le focus revient au déclencheur.",
      "Les erreurs attendent le premier envoi, puis suivent la frappe ; le premier champ fautif prend le focus ; chaque erreur est reliée à son champ.",
      "Le motif est un groupe de boutons radio ; le compteur du message est relié au champ.",
      "La confirmation est un statut, et le focus passe au bouton « Fermer ».",
    ],
    api: [
      { prop: "onSubmit", type: "(values, { elapsedMs, honeypot }) => Promise<void | { fieldErrors?; message? }>", text: "Envoie le message ; rejetez en cas d'échec réseau. Obligatoire." },
      { prop: "reasons", type: "{ label; icon? }[]", default: "5 motifs", text: "Les motifs proposés." },
      { prop: "eyebrow / title / body / consent", type: "string / ReactNode", text: "Les textes de la fenêtre." },
      { prop: "hash", type: "string", default: "« #contact »", text: "Le lien qui l'ouvre ; openContactDialog() l'ouvre aussi." },
      { prop: "trigger", type: "(open) => ReactNode", text: "Un bouton rendu sur place." },
      { prop: "maxMessage", type: "number", default: "2000", text: "Longueur maximale du message." },
    ],
  },
  {
    slug: "cookie-consent",
    group: "confiance",
    sub: "blocs-cookies",
    title: "Consentement aux cookies",
    lead: "Un bandeau compact tant que la personne n'a pas choisi, « Tout refuser » aussi visible que « Tout accepter », et des préférences que tout lien #cookie-settings rouvre. GPC respecté.",
    origin: "Repris d'un site produit de l'auteur : catégories, nom du cookie et version passés en paramètres.",
    usage: `import { CookieConsent, useConsent } from "@/components/dahomey/sections/cookie-consent"

const categories = [{ id: "analytics", title: "Mesure d'audience", description: "Compte les visites." }]
<CookieConsent categories={categories} />

// Ailleurs : rien ne se charge avant le oui.
const consent = useConsent({ categories: ["analytics"] })
if (consent.has("analytics")) loadAnalytics()`,
    a11y: [
      "Le bandeau est une région nommée ; les deux choix ont la même taille et le même poids.",
      "Les préférences sont une <dialog> native ; chaque catégorie est un interrupteur (role=switch) nommé par son titre et décrit par son texte.",
      "« Strictement nécessaire » est verrouillé et le dit (aria-disabled).",
    ],
    api: [
      { prop: "categories", type: "{ id; title; description }[]", text: "Les catégories facultatives. Obligatoire." },
      { prop: "necessary", type: "string", text: "Ce que fait le stockage nécessaire." },
      { prop: "name / version / maxAge", type: "string / number / number", default: "dh_consent / 1 / 6 mois", text: "Le cookie ; augmenter version redemande à tout le monde." },
      { prop: "privacyHref", type: "string", default: "« /confidentialite »", text: "La politique de confidentialité." },
      { prop: "position", type: '"fixed" | "contained"', default: '"fixed"', text: "En bas de la fenêtre, ou de son parent positionné." },
      { prop: "useConsent()", type: "{ ready; record; has(id); save; reset }", text: "Le choix courant, partagé par tous les lecteurs." },
    ],
  },
  {
    slug: "status-page",
    group: "confiance",
    sub: "blocs-statut",
    title: "Page d'état des services",
    lead: "Une page d'état qui vérifie pour de vrai : chaque adresse est interrogée depuis le navigateur et chronométrée chaque minute, avec une barre par jour, grise avant le début des relevés.",
    origin: "Repris de la page d'état d'un site produit de l'auteur : les vérifications côté serveur deviennent des vérifications dans le navigateur.",
    usage: `import { StatusPage } from "@/components/dahomey/sections/status-page"

<StatusPage
  groups={[{ id: "app", title: "Application" }]}
  targets={[{ id: "api", name: "API", url: "/api/health", group: "app" }]}
  since="2026-12-01"
  incidents={[]}
/>`,
    a11y: [
      "Le verdict est annoncé (aria-live) à chaque relevé.",
      "Chaque barre de jour est nommée (« 9 décembre : Opérationnel ») ; la dernière est focusable et les flèches parcourent les autres.",
      "Les vérifications s'arrêtent dans un onglet caché.",
    ],
    api: [
      { prop: "targets", type: "{ id; name; description?; url; group }[]", text: "Les adresses vérifiées : même origine ou CORS ouvert. Obligatoire." },
      { prop: "groups", type: "{ id; title; lead? }[]", text: "Les groupes, dans l'ordre d'affichage. Obligatoire." },
      { prop: "incidents", type: "{ title; components; impact; started; resolved; body? }[]", text: "Les incidents, qui colorent les jours." },
      { prop: "since", type: "string", default: "aujourd'hui", text: "Premier jour surveillé ; avant, les barres restent grises." },
      { prop: "days / every / slowMs", type: "number", default: "60 / 60 / 1500", text: "Barres par service, secondes entre deux relevés, seuil de lenteur." },
      CLASS,
    ],
  },
];

export const SECTION_COUNT = SECTION_ITEMS.length;
export const sectionHref = (slug: string) => `/sections/${slug}`;
