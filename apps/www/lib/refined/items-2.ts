/*
 * The second batch of the showcase family: site pieces, subscription and loyalty, app screens.
 * Same shape as items.ts, which appends this list to REFINED_ITEMS.
 */
import type { ItemProp } from "@/components/site/item-docs";
import type { RefinedItem } from "./items";

const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes ajoutées au conteneur." };
const LOCALE: ItemProp = { prop: "locale", type: '"fr" | "en"', default: '"fr"', text: "La langue des textes intégrés." };

export const REFINED_ITEMS_2: RefinedItem[] = [
  /* ------------------------------------------------------------ navigation */
  {
    slug: "floating-contact",
    section: "navigation",
    sub: "blocs-contact",
    title: "Contact flottant",
    lead: "Un bouton de contact posé dans un coin qui ouvre une petite carte : qui répond, s'il est là maintenant (d'après les horaires, dans le fuseau de l'équipe), puis une ligne par canal : messagerie, e-mail, téléphone, rendez-vous.",
    origin:
      "Refait d'après le bouton de messagerie flottant et la fenêtre de contact de deux anciens sites : plus de bulle de discussion factice, de vrais liens, la disponibilité calculée, aucun logo de marque imposé.",
    usage: `import { FloatingContact } from "@/components/dahomey/refined/floating-contact"

<FloatingContact
  person="Awa Houngbo"
  role="Accueil"
  hours={{ days: [1, 2, 3, 4, 5], from: "08:30", to: "18:00", timeZone: "Africa/Porto-Novo" }}
  channels={[
    { label: "Message", detail: "+229 01 97 00 00 00", href: "https://wa.me/22901970000000", icon: <MessageCircle /> },
    { label: "E-mail", href: "mailto:bonjour@exemple.bj", icon: <Mail /> },
  ]}
/>`,
    a11y: [
      "Motif disclosure : le bouton porte aria-expanded et aria-controls ; la carte est un groupe nommé de vrais liens.",
      "À l'ouverture, le focus va sur le premier canal ; flèches haut et bas parcourent les canaux.",
      "Échap ferme et rend le focus au bouton ; un clic dehors ou la sortie du focus ferme aussi.",
      "La disponibilité est écrite en toutes lettres (« Disponible maintenant », « Absent · retour lundi à 08:30 ») : le point de couleur n'est qu'un rappel.",
    ],
    api: [
      { prop: "person / role", type: "string", text: "Qui répond, et son rôle." },
      { prop: "channels", type: "{ label, detail?, href, icon?, external? }[]", text: "Les canaux, dans l'ordre ; les liens http s'ouvrent dans un nouvel onglet." },
      { prop: "hours", type: "{ days, from, to, timeZone? }", text: "Les horaires ; sans eux, pas de disponibilité affichée." },
      { prop: "note / label", type: "string", text: "La ligne sous l'en-tête et le nom du bouton." },
      { prop: "side / position", type: '"left" | "right" / "fixed" | "absolute"', default: '"right" / "fixed"', text: "Le coin, et fixé à la fenêtre ou à un parent positionné." },
      { prop: "defaultOpen / now", type: "boolean / Date", text: "Ouvert au premier rendu ; l'heure de lecture des horaires (tests, aperçus)." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "smooth-scroll",
    section: "navigation",
    sub: "an-defilement",
    title: "Défilement lissé",
    lead: "Lisse le défilement à la molette, pour la page ou pour un seul élément qui défile. Les ancres de la page glissent jusqu'à leur cible et y posent le focus ; le tactile et le clavier restent natifs.",
    origin:
      "Refait d'après l'enveloppe de défilement d'un ancien site : même moteur (Lenis, MIT), plus l'arrêt sous mouvements réduits, les ancres accessibles, un élément au lieu de la page et un crochet pour défiler par code.",
    usage: `import { SmoothScroll, useSmoothScroll } from "@/components/dahomey/refined/smooth-scroll"

// app/layout.tsx
<SmoothScroll anchorOffset={-72}>{children}</SmoothScroll>

// n'importe où dessous
const { scrollTo } = useSmoothScroll()
<button onClick={() => scrollTo("#tarifs")}>Voir les tarifs</button>`,
    a11y: [
      "Sous prefers-reduced-motion, rien n'est lissé : Lenis n'est même pas démarré, et scrollTo saute directement.",
      "Un lien d'ancre glisse jusqu'à sa cible puis lui donne le focus (tabindex=-1 ajouté si besoin) : le clavier repart de là.",
      "Le clavier (flèches, Page suivante, Espace) et le tactile gardent le défilement natif du système.",
      "Les éléments marqués data-scroll-native (code, cartes, listes internes) gardent leur propre défilement.",
    ],
    api: [
      { prop: "enabled", type: "boolean", default: "true", text: "Coupe le lissage sans démonter." },
      { prop: "wrapperRef / contentRef", type: "RefObject<HTMLElement>", text: "Un élément qui défile et son enfant direct, au lieu de la fenêtre." },
      { prop: "duration", type: "number", default: "1.1", text: "La durée du glissé, en secondes." },
      { prop: "anchorOffset", type: "number", default: "0", text: "Ajouté à chaque cible d'ancre : la hauteur d'un en-tête collant, en négatif." },
      { prop: "preventSelector", type: "string", default: '"[data-scroll-native]"', text: "Les zones qui gardent le défilement natif." },
      { prop: "useSmoothScroll()", type: "{ scrollTo, smooth }", text: "Défile vers un nombre, un sélecteur ou un élément ; smooth dit si le lissage tourne." },
    ],
  },
  /* ------------------------------------------------------------ sections */
  {
    slug: "blog-kit",
    section: "sections",
    sub: "blocs-blog",
    title: "Kit de blog",
    lead: "Tout un blog : l'index avec ses rubriques, l'article à la une, les suivants et la liste ; la carte d'article en deux formats ; la page de lecture avec barre de progression, sommaire qui suit la lecture, citation et figure légendée.",
    origin: "Refait d'après le blog d'un ancien site : mêmes pièces (index, carte, lecture, blocs), mais mesure de lecture tenue, temps de lecture calculé, sommaire vivant et vraies images.",
    usage: `import { ArticleCard, ArticleReader, BlogIndex, PullQuote } from "@/components/dahomey/refined/blog-kit"

<BlogIndex title="Le journal" articles={articles} />

<ArticleReader
  article={article}
  standfirst="…"
  sections={[{ id: "debut", title: "Une bande à la fois", content: <p>…</p> }]}
/>`,
    a11y: [
      "Chaque carte est un seul lien, nommé par son titre ; l'image y est décorative.",
      "Les rubriques sont des boutons à bascule (aria-pressed) avec leur nombre d'articles.",
      'La lecture a une vraie barre de progression (progressbar) et un sommaire (nav) dont l\'entrée en cours porte aria-current="location".',
      "Un clic dans le sommaire défile (sans animation sous mouvements réduits) et pose le focus sur le titre de la section.",
    ],
    api: [
      { prop: "articles", type: "Article[]", text: "slug, href, title, excerpt, category, author, date, image?, minutes? (calculé depuis body ou excerpt sinon)." },
      { prop: "BlogIndex title / intro", type: "string", text: "L'en-tête de l'index." },
      { prop: "ArticleCard variant", type: '"feature" | "row"', default: '"feature"', text: "Grande carte à image, ou ligne compacte à vignette." },
      { prop: "ArticleReader sections", type: "{ id, title, content }[]", text: "Le texte, section par section ; le sommaire en est tiré." },
      { prop: "ArticleReader scroller", type: "RefObject<HTMLElement>", text: "Lit la progression dans un élément qui défile au lieu de la fenêtre." },
      { prop: "PullQuote / ArticleFigure", type: "{ cite? } / { src, alt, caption?, credit? }", text: "Les blocs de texte." },
      LOCALE,
    ],
  },
  {
    slug: "card-fan",
    section: "sections",
    sub: "m-carrousels",
    title: "Éventail de cartes",
    lead: "Des cartes étalées comme une main de jeu : l'active droite au premier plan, ses voisines tournées et reculées de chaque côté. Flèches, clic sur une voisine, glissé ou clavier l'amènent devant.",
    origin:
      "Refait de zéro d'après le carrousel de films en éventail d'une ancienne landing (code d'origine non repris) : sans bibliothèque d'animation, avec l'éventail qui boucle et les annonces de carrousel.",
    usage: `import { CardFan } from "@/components/dahomey/refined/card-fan"

<CardFan
  label="Films de la semaine"
  cards={[{ id: "1", title: "Le lac debout", meta: "Documentaire · 52 min", image: "/films/lac.webp", href: "/films/lac" }]}
/>`,
    a11y: [
      "Une région « carrousel » nommée ; chaque carte est une diapositive (« 3 sur 7 : titre »), les cartes de côté sont inertes.",
      "Flèches gauche et droite, Début et Fin changent de carte ; les boutons Précédent et Suivant sont nommés.",
      "Le titre et le compteur sous l'éventail sont lus poliment à chaque changement.",
      "Sous prefers-reduced-motion, les cartes changent de place sans tourner.",
    ],
    api: [
      { prop: "cards", type: "{ id, title, meta?, image, alt?, href? }[]", text: "Les cartes ; href rend la carte active cliquable." },
      { prop: "label", type: "string", default: '"Sélection"', text: "Le nom du carrousel." },
      { prop: "defaultIndex", type: "number", text: "La carte de devant au départ ; celle du milieu sinon." },
      { prop: "cardWidth / spread", type: "number", default: "220 / 9", text: "La largeur d'une carte (elle réduit avec son conteneur) et l'angle entre deux voisines." },
      { prop: "onSelect", type: "(card, index) => void", text: "Après chaque changement." },
      LOCALE,
      CLASS,
    ],
  },
  /* ------------------------------------------------------------ effects */
  {
    slug: "text-hover-outline",
    section: "effets",
    sub: "an-texte",
    title: "Mot en contour révélé",
    lead: "Un grand mot tracé en filet. Autour du pointeur, le contour prend la couleur du thème dans un disque aux bords doux qui suit le pointeur avec un léger retard ; ailleurs, il reste un filet discret. À l'apparition, le contour se dessine une fois.",
    origin:
      "Réécrit de zéro d'après l'effet de survol de texte d'un ancien site (code d'origine non repris) : sans dégradé coloré ni halo, un masque seulement, et le cadrage calculé sur le mot réel.",
    usage: `import { TextHoverOutline } from "@/components/dahomey/refined/text-hover-outline"

<TextHoverOutline text="Ganvié" />`,
    a11y: [
      'Le mot est une image nommée par son texte (role="img") : les lecteurs d\'écran lisent le mot une fois.',
      "Rien n'est interactif : l'effet n'ajoute aucune étape au clavier.",
      "Sous prefers-reduced-motion, le contour ne se dessine pas et le disque suit le pointeur sans retard.",
    ],
    api: [
      { prop: "text", type: "string", text: "Le mot ou la courte phrase." },
      { prop: "radius", type: "number", default: "0.22", text: "Le rayon du disque, en part de la largeur du mot." },
      { prop: "weight / strokeWidth", type: "number", default: "700 / 1.1", text: "La graisse et l'épaisseur du filet, en px à toute taille." },
      { prop: "color", type: "string", default: '"var(--primary)"', text: "La couleur révélée." },
      CLASS,
    ],
  },
  {
    slug: "cursor-mask-reveal",
    section: "effets",
    sub: "m-masques",
    title: "Lentille de révélation",
    lead: "Deux couches dans un cadre : ce que tout le monde voit, et ce qu'il y a dessous. Sous le pointeur, une lentille ronde ouvre sur la couche cachée et le suit ; elle s'élargit au-dessus des mots marqués. Un bouton révèle tout, pour le clavier et le tactile.",
    origin:
      "Réécrit de zéro d'après l'effet de masque au curseur d'un ancien site (code d'origine non repris) : un bouton de révélation complète, la couche cachée vraiment cachée aux lecteurs d'écran jusqu'à ce qu'on la montre.",
    usage: `import { CursorMaskReveal } from "@/components/dahomey/refined/cursor-mask-reveal"

<CursorMaskReveal reveal={<Face inverse />}>
  <Face />
</CursorMaskReveal>

// dans une couche : <span data-reveal-grow>magnifiques</span> élargit la lentille`,
    a11y: [
      "La couche cachée est inert et aria-hidden tant qu'elle n'est pas révélée ; révélée, c'est la couche visible qui le devient.",
      "Le bouton « Tout révéler » (aria-pressed) donne le même contenu au clavier et au tactile.",
      "Sous prefers-reduced-motion, la lentille suit sans amorti et la révélation complète se fait d'un coup.",
    ],
    api: [
      { prop: "children / reveal", type: "ReactNode", text: "La couche visible et la couche dessous, mises en page de la même façon." },
      { prop: "size / grow", type: "number", default: "56 / 260", text: "Le diamètre de la lentille au repos et au-dessus d'un élément data-reveal-grow, en px." },
      { prop: "revealLabel", type: "string", default: '"Tout révéler"', text: "Le texte du bouton." },
      LOCALE,
      CLASS,
    ],
  },
  /* ------------------------------------------------------------ display */
  {
    slug: "ai-island",
    section: "affichage",
    sub: "ia-orbes",
    title: "Île d'assistant",
    lead: "La présence d'un assistant en une pastille en haut d'écran, qui change de forme selon ce qu'il fait : petite au repos, plus large avec un niveau et une horloge quand il écoute, son étape en cours quand il travaille, une carte avec la réponse et ses actions, une erreur courte avec « Réessayer ».",
    origin: "Refait d'après l'île dynamique d'assistant d'une ancienne landing : cinq états lisibles au lieu d'une animation de 1 400 lignes, sans effets lumineux, la forme gardant son centre.",
    usage: `import { AiIsland } from "@/components/dahomey/refined/ai-island"

<AiIsland
  state="thinking"
  step="Lecture de 3 factures"
  stepIndex={0}
  stepCount={3}
  answer={<>Les factures font 412 500 F.</>}
  actions={[{ label: "Copier", onClick: copy }]}
/>`,
    a11y: [
      "L'état est dit poliment aux lecteurs d'écran (« J'écoute », l'étape, « Réponse »).",
      "La carte de réponse se réduit par un bouton (aria-expanded) ou Échap, et se rouvre de même.",
      "Au repos, la pastille devient un bouton si onAsk est donné ; l'erreur porte son bouton « Réessayer ».",
      "Sous prefers-reduced-motion, la forme change d'un coup et le niveau d'écoute reste immobile.",
    ],
    api: [
      { prop: "state", type: '"idle" | "listening" | "thinking" | "answer" | "error"', text: "Ce que fait l'assistant." },
      { prop: "name", type: "string", default: '"Assistant"', text: "Son nom, au repos et sur la carte." },
      { prop: "step / stepIndex / stepCount", type: "string / number / number", text: "L'étape en cours pendant le travail, et son rang." },
      { prop: "answer / actions", type: "ReactNode / { label, onClick }[]", text: "La réponse ; la première action est mise en avant." },
      { prop: "onAsk / onRetry", type: "() => void", text: "Le bouton du repos et celui de l'erreur." },
      { prop: "listeningSince", type: "number", text: "Le début de l'écoute (ms), pour l'horloge." },
      LOCALE,
      CLASS,
    ],
  },
  /* ------------------------------------------------------------ mockups */
  {
    slug: "device-frame",
    section: "maquettes",
    sub: "a-maquettes",
    title: "Cadre d'appareil",
    lead: "Un appareil pour présenter un écran : téléphone, tablette, fenêtre de navigateur ou ordinateur portable. Le contenu est mis en page à la vraie taille d'écran (390 × 844, 1280 × 800…) puis réduit à la largeur du cadre : une vraie page s'y lit juste.",
    origin: "Refait d'après le cadre de téléphone d'une ancienne maquette : dessiné et non photographié, sans marque de fabricant, quatre appareils au lieu d'un, mis à l'échelle de son conteneur.",
    usage: `import { DeviceFrame } from "@/components/dahomey/refined/device-frame"

<DeviceFrame device="phone" label="L'écran des commandes">
  <OrdersScreen />
</DeviceFrame>

<DeviceFrame device="browser" url="exemple.bj/journal" label="Le journal" interactive>
  <Journal />
</DeviceFrame>`,
    a11y: [
      "Par défaut, le cadre est une image nommée par label : son contenu est caché aux lecteurs d'écran et inerte.",
      "Avec interactive, le contenu reste atteignable au clavier (liens, boutons) et le cadre est une simple figure nommée.",
      "Rien ne bouge : aucune animation à couper.",
    ],
    api: [
      { prop: "device", type: '"phone" | "tablet" | "browser" | "laptop"', default: '"phone"', text: "L'appareil." },
      { prop: "label", type: "string", text: "Ce que montre l'écran." },
      { prop: "url / time / statusBar", type: "string / string / boolean", default: '— / "9:41" / true', text: "L'adresse du navigateur ; l'heure et la barre d'état du téléphone et de la tablette." },
      { prop: "interactive", type: "boolean", default: "false", text: "Laisse le contenu atteignable." },
      { prop: "screen", type: "{ width, height }", text: "Une autre taille d'écran pour la mise en page." },
      CLASS,
    ],
  },
  /* ------------------------------------------------------------ subscription */
  {
    slug: "plan-picker",
    section: "abonnement",
    sub: "co-abonnements",
    title: "Choix de formule",
    lead: "Changer de formule dans une app : facturation mensuelle ou annuelle, nombre de sièges, puis les formules en un seul groupe de boutons radio. Le récapitulatif dit le total des sièges, ce qui est facturé et quand, et l'économie annuelle.",
    origin:
      "Refait d'après la facturation et la refonte d'abonnement de deux anciennes apps : sans dégradé sur la carte conseillée, montants exacts en unités mineures, formule actuelle non reprenable à l'identique.",
    usage: `import { PlanPicker } from "@/components/dahomey/refined/plan-picker"

<PlanPicker
  currentPlan="essentiel"
  currentSeats={3}
  plans={[{ id: "equipe", name: "Équipe", blurb: "…", price: { monthly: 2400, yearly: 2000 }, features: ["Rôles et droits"] }]}
  onConfirm={({ plan, seats, period }) => upgrade(plan.id, seats, period)}
/>`,
    a11y: [
      "Les formules sont un radiogroup : une seule tabulation, les flèches changent le choix et sautent les formules trop petites pour les sièges demandés.",
      "La période est une paire de boutons à bascule ; les sièges, un champ numérique avec boutons − et + nommés.",
      "Le récapitulatif est lu poliment quand il change ; le bouton dit exactement l'action (« Passer à Équipe »).",
    ],
    api: [
      { prop: "plans", type: "{ id, name, blurb, price: { monthly, yearly }, features, tag?, maxSeats? }[]", text: "Les formules ; prix par siège et par mois, en unités mineures." },
      { prop: "currentPlan / currentSeats", type: "string / number", text: "L'abonnement en cours." },
      { prop: "defaultPlan / defaultSeats / defaultPeriod", type: 'string / number / "month" | "year"', text: "Le choix de départ." },
      { prop: "currency", type: "string", default: '"EUR"', text: "La devise." },
      { prop: "onConfirm", type: "({ plan, seats, period, perBilling }) => void", text: "Au clic sur le bouton." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "cancel-flow",
    section: "abonnement",
    sub: "co-abonnements",
    title: "Résiliation en deux étapes",
    lead: "Résilier honnêtement, dans une fenêtre : d'abord pourquoi (une raison, un commentaire facultatif), puis une offre qui répond à cette raison (pause, remise, appel) ou directement la confirmation, qui dit ce qui se passe et quand. Résilier reste à un clic à la deuxième étape.",
    origin: "Refait d'après la rétention à la résiliation d'une ancienne app : l'offre ne cache jamais la sortie, la date de fin et le sort des données sont écrits.",
    usage: `import { CancelFlow } from "@/components/dahomey/refined/cancel-flow"

<CancelFlow
  planName="Équipe"
  activeUntil="2026-12-31"
  reasons={[{ id: "price", label: "C'est trop cher", offer: { title: "−30 % pendant 3 mois", text: "…", accept: "Prendre la remise" } }]}
  onCancel={(reason, comment) => cancel(reason, comment)}
  onAcceptOffer={(reason) => applyOffer(reason)}
/>`,
    a11y: [
      "Une vraie fenêtre modale (Base UI) : focus piégé, Échap ferme, le focus revient au bouton de départ.",
      "Les raisons sont un radiogroup au clavier ; « Continuer » reste désactivé tant qu'aucune n'est choisie.",
      "À chaque étape, le focus va sur sa première action ; titre et description sont liés à la fenêtre.",
    ],
    api: [
      { prop: "reasons", type: "{ id, label, offer?: { title, text, accept } }[]", text: "Les raisons ; sans offre, on passe à la confirmation." },
      { prop: "planName / activeUntil", type: "string / Date | string", text: "La formule et la fin de la période payée." },
      { prop: "onCancel / onAcceptOffer", type: "(reason, comment) => void / (reason) => void", text: "La résiliation confirmée ; l'offre acceptée." },
      { prop: "triggerLabel", type: "string", default: '"Résilier l\'abonnement"', text: "Le texte du bouton." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "credit-packs",
    section: "abonnement",
    sub: "co-abonnements",
    title: "Crédits et recharges",
    lead: "Les crédits d'usage : le solde du mois en jauge graduée (utilisés, restants, date de remise à zéro, seuil marqué), les recharges en groupe radio avec leur prix aux cent et l'économie, la recharge automatique et son seuil, puis le bouton qui dit exactement ce qui sera débité.",
    origin: "Refait d'après les packs de crédits d'une ancienne app : économie calculée et non affichée à la main, seuil visible sur la jauge, solde bas signalé en clair.",
    usage: `import { CreditPacks } from "@/components/dahomey/refined/credit-packs"

<CreditPacks
  used={1680}
  allowance={2000}
  resetsOn="2027-01-01"
  packs={[{ id: "s", credits: 500, price: 900 }, { id: "m", credits: 2000, price: 3000 }]}
  onBuy={(pack) => checkout(pack.id)}
/>`,
    a11y: [
      "Le solde est un meter avec sa valeur dite en mots (« 320 restants »).",
      "Les recharges sont un radiogroup au clavier ; la recharge automatique est un interrupteur (switch) lié à son explication.",
      "Le seuil est un vrai select, désactivé tant que la recharge automatique est coupée.",
    ],
    api: [
      { prop: "used / allowance", type: "number", text: "Les crédits utilisés et l'allocation du mois." },
      { prop: "resetsOn", type: "Date | string", text: "La remise à zéro." },
      { prop: "packs", type: "{ id, credits, price, tag? }[]", text: "Les recharges ; price en unités mineures." },
      { prop: "autoTopUp / thresholds", type: "boolean / number[]", default: "false / [50, 100, 250]", text: "La recharge automatique et les seuils proposés." },
      { prop: "onBuy / onAutoChange", type: "(pack) => void / (on, threshold) => void", text: "L'achat ; le réglage automatique." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "loyalty-card",
    section: "abonnement",
    sub: "co-portefeuille",
    title: "Carte de fidélité",
    lead: "Le membre, son palier et ses points, le chemin vers le palier suivant en barre graduée où chaque palier est marqué, une rangée de tampons (la dixième commande offerte, par exemple) et les avantages, débloqués ou non.",
    origin: "Refait d'après le badge de fidélité d'une ancienne app mobile : sans étoile dorée, des paliers nommés librement, la rosette pour ce qui est acquis.",
    usage: `import { LoyaltyCard } from "@/components/dahomey/refined/loyalty-card"

<LoyaltyCard
  member="Awa Houngbo"
  points={1340}
  tiers={[{ name: "Cauri", from: 0 }, { name: "Lagune", from: 500 }, { name: "Palais", from: 2000 }]}
  stamps={7}
  stampReward="une livraison offerte"
/>`,
    a11y: [
      "Les points sont un meter dont la valeur dit ce qui manque (« Encore 660 points pour Palais »).",
      "Les tampons sont dits en une phrase (« 7 tampons sur 10. Encore 3 pour… ») ; la rangée dessinée est décorative.",
      "Sous prefers-reduced-motion, la barre et les tampons sont pleins d'emblée.",
    ],
    api: [
      { prop: "member / since", type: "string", text: "Le nom et l'ancienneté." },
      { prop: "points / tiers", type: "number / { name, from }[]", text: "Le solde et les paliers." },
      { prop: "stamps / stampsGoal / stampReward", type: "number / number / string", default: "— / 10 / —", text: "La carte à tampons, facultative." },
      { prop: "rewards", type: "{ label, detail?, unlocked? }[]", text: "Les avantages." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "referral-card",
    section: "abonnement",
    sub: "col-partage",
    title: "Parrainage",
    lead: "Inviter : ce que chacun reçoit, les trois étapes, le lien personnel avec un bouton Copier qui confirme, le partage par e-mail, par messagerie et par la feuille de partage du système, les chiffres et les invitations avec leur statut.",
    origin: "Refait d'après l'écran de parrainage d'une ancienne app mobile : un lien lisible et copiable, des statuts écrits, aucun compteur gonflé.",
    usage: `import { ReferralCard } from "@/components/dahomey/refined/referral-card"

<ReferralCard
  link="https://exemple.bj/i/awa-7k2"
  reward="un mois offert"
  message="Je t'invite : on a chacun un mois offert."
  messageHref={(text) => \`https://wa.me/?text=\${text}\`}
  referrals={[{ name: "Koffi Adjovi", status: "rewarded" }]}
/>`,
    a11y: [
      "Le lien est un champ en lecture seule nommé, sélectionné au focus ; « Copié » est annoncé poliment.",
      "Le partage système n'apparaît que si le navigateur le propose.",
      "Les statuts sont écrits (Invité, Inscrit, Récompensé) : la pastille n'est qu'un rappel.",
    ],
    api: [
      { prop: "link / reward / message", type: "string", text: "Le lien, la récompense et le texte partagé avec le lien." },
      { prop: "messageHref", type: "(encoded) => string", text: "Construit le lien de messagerie." },
      { prop: "referrals", type: "{ name, status, date? }[]", text: "Les invitations." },
      { prop: "earned", type: "string", text: "Le total gagné, déjà formaté." },
      LOCALE,
      CLASS,
    ],
  },
  /* ------------------------------------------------------------ app screens */
  {
    slug: "file-manager",
    section: "ecrans",
    sub: "col-fichiers",
    title: "Gestionnaire de fichiers",
    lead: "L'arborescence des dossiers sur le côté, une barre avec le chemin, la recherche et l'affichage en grille ou en liste, le contenu du dossier, et un panneau de détails pour l'élément choisi (aperçu, type, taille, date, auteur).",
    origin: "Refait d'après le gestionnaire de documents d'une ancienne app (un fichier de près de 4 000 lignes) : découpé, générique, piloté par un arbre de données, entièrement au clavier.",
    usage: `import { FileManager } from "@/components/dahomey/refined/file-manager"

<FileManager
  root={{ id: "root", name: "Documents", kind: "folder", children: [/* dossiers et fichiers */] }}
  onOpenFile={(file) => preview(file)}
/>`,
    a11y: [
      "L'arborescence est un tree : flèches haut et bas, droite pour ouvrir ou descendre, gauche pour fermer ou remonter, Entrée pour afficher le dossier.",
      "Le contenu est une listbox : les flèches se déplacent en deux dimensions dans la grille, Entrée ouvre, Retour arrière remonte d'un dossier.",
      'Le chemin est un fil d\'Ariane (nav) dont le dossier courant porte aria-current="location" ; la vue est une paire de boutons à bascule nommés.',
    ],
    api: [
      { prop: "root", type: "FileNode", text: "L'arbre : { id, name, kind, size?, modified?, by?, thumb?, children? }." },
      { prop: "defaultFolder", type: "string", text: "Le dossier ouvert au départ." },
      { prop: "defaultView", type: '"grid" | "list"', default: '"grid"', text: "L'affichage de départ." },
      { prop: "onOpenFile", type: "(file) => void", text: "Un fichier ouvert (Entrée, double clic, bouton Ouvrir)." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "activity-feed",
    section: "ecrans",
    sub: "d-journaux",
    title: "Activité et pièces jointes",
    lead: "L'historique d'un document (facture, devis, contrat) à côté de ses pièces jointes : événements par jour, du plus récent, avec leur marque, qui, quoi et quand ; commentaires cités en entier ; paiement et signature finissent sur la rosette. On commente, on joint, on retire.",
    origin:
      "Refait de zéro d'après les panneaux d'activité et de pièces jointes de deux outils libres (code non lu, licence incompatible) : un seul fil lisible et des pièces jointes à portée de main.",
    usage: `import { ActivityFeed } from "@/components/dahomey/refined/activity-feed"

<ActivityFeed
  me="Awa Houngbo"
  events={[{ id: "1", kind: "sent", at: "2026-12-12T09:20", actor: "Awa", text: "l'a envoyée au client" }]}
  attachments={[{ id: "a1", name: "F-2026-042.pdf", size: 182000, href: "/f.pdf" }]}
  onAttach={(files) => upload(files)}
/>`,
    a11y: [
      "Deux régions nommées (Activité, Pièces jointes) ; chaque jour est une liste ordonnée, chaque heure un élément time.",
      "Le commentaire a son étiquette ; Ctrl ou Cmd + Entrée publie.",
      "Chaque pièce jointe a un lien « Télécharger … » et un bouton « Retirer … » nommés ; le retrait est annoncé.",
    ],
    api: [
      { prop: "events", type: "{ id, kind, at, actor, text, quote? }[]", text: "kind : created, sent, viewed, reminder, comment, paid, signed, attachment, status." },
      { prop: "attachments", type: "{ id, name, size, href?, by? }[]", text: "Les pièces jointes ; size en octets." },
      { prop: "me / now", type: "string / Date", text: "L'utilisateur courant ; le « aujourd'hui » des groupes." },
      { prop: "onAttach / onRemove / onComment", type: "(files) => Attachment[] | void / (id) => void / (text) => void", text: "Les actions ; onAttach peut renvoyer les fichiers envoyés." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "pipeline-bar",
    section: "ecrans",
    sub: "r-progression",
    title: "Barre d'étapes segmentée",
    lead: "Où en est un ensemble de dossiers, en une barre : un segment par étape, large comme sa part (une étape non vide reste assez large pour se lire et se cliquer), en paliers de la couleur du thème. Chaque segment filtre la liste dessous.",
    origin: "Refait d'après la barre de pipeline d'un ancien tableau de bord de certification : parts calculées, légende qui répète libellés et nombres, filtres à bascule.",
    usage: `import { PipelineBar } from "@/components/dahomey/refined/pipeline-bar"

<PipelineBar
  label="dossiers"
  stages={[{ id: "new", label: "Nouveaux", count: 6 }, { id: "done", label: "Certifiés", count: 8 }]}
  value={stage}
  onValueChange={setStage}
/>`,
    a11y: [
      "Chaque segment est un bouton à bascule (aria-pressed) nommé « Étape : 9 sur 48 ».",
      "La légende répète libellés et nombres : rien ne dépend de la couleur seule.",
      "« Toutes les étapes » apparaît dès qu'un filtre est posé.",
    ],
    api: [
      { prop: "stages", type: "{ id, label, count, hint? }[]", text: "Les étapes, dans l'ordre." },
      { prop: "value / defaultValue / onValueChange", type: "string | null", text: "L'étape filtrée (contrôlée ou non)." },
      { prop: "label", type: "string", default: '"au total"', text: "Ce qui est compté." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "step-timeline",
    section: "ecrans",
    sub: "n-etapes",
    title: "Parcours vertical",
    lead: "Un parcours en étapes, de haut en bas, sur un rail : rosette quand c'est fait, icône cerclée de la couleur du thème pour l'étape en cours, anneau fin pour la suite, croix pour un blocage. L'étape en cours s'ouvre sur sa description, sa liste et ses actions.",
    origin:
      "Refait d'après le parcours de certification vertical d'un ancien tableau de bord : un rail rempli jusqu'à l'étape en cours, des tâches cochées à la rosette, des actions à l'endroit où on en a besoin.",
    usage: `import { StepTimeline } from "@/components/dahomey/refined/step-timeline"

<StepTimeline
  title="Dossier de certification"
  steps={[
    { id: "a", title: "Dépôt du dossier", status: "done", date: "4 nov." },
    { id: "b", title: "Audit sur site", status: "current", tasks: [{ label: "Choisir la date", done: true }], actions: [{ label: "Envoyer la convocation", onClick: send, primary: true }] },
  ]}
/>`,
    a11y: [
      "Une liste ordonnée ; chaque titre dit son rang (« 3 sur 5 ») et son statut est écrit.",
      "Les détails s'ouvrent par un bouton disclosure (aria-expanded, aria-controls) ; l'étape en cours et les blocages sont ouverts d'emblée.",
      "Les tâches disent « Terminé » ou « À venir » aux lecteurs d'écran, pas seulement par la rosette.",
    ],
    api: [
      { prop: "steps", type: "{ id, title, status, icon?, date?, description?, tasks?, actions?, blocker? }[]", text: "status : done, current, upcoming, blocked." },
      { prop: "title", type: "string", text: "L'en-tête, avec le compte des étapes faites." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "org-chart",
    section: "ecrans",
    sub: "col-membres",
    title: "Organigramme éditable",
    lead: "Un organigramme qu'on modifie sur place : des cartes reliées par des filets de haut en bas, chacune marquée de son type de poste (une couleur et un mot, du thème). Ajouter un rattaché, renommer, changer le type, retirer : à la souris ou au clavier.",
    origin:
      "Refait d'après l'onglet organigramme d'une ancienne app : types de poste tirés du thème, édition dans la carte, arbre au clavier, rattachés qui remontent quand on retire leur responsable.",
    usage: `import { OrgChart } from "@/components/dahomey/refined/org-chart"

<OrgChart
  defaultValue={{ id: "d", name: "Awa Houngbo", role: "Directrice", kind: "dir", children: [] }}
  kinds={[{ id: "dir", label: "Direction", tone: "primary" }, { id: "ped", label: "Pédagogie", tone: "brand-2" }]}
  onChange={save}
/>`,
    a11y: [
      "Un tree : flèche bas vers le premier rattaché, haut vers le responsable, gauche et droite entre collègues, Début pour revenir en haut.",
      "Entrée (ou F2) modifie la carte, Inser ou + ajoute un rattaché, Suppr retire ; chaque changement est annoncé.",
      "Dans l'édition, Échap annule et rend le focus à la carte ; le type de poste est un vrai select.",
      "Le type est écrit sur chaque carte et dans la légende : la couleur n'est qu'un rappel.",
    ],
    api: [
      { prop: "value / defaultValue / onChange", type: "OrgNode", text: "L'arbre { id, name, role, kind?, children? }, contrôlé ou non." },
      { prop: "kinds", type: "{ id, label, tone }[]", text: "Les types de poste ; tone : primary, brand-2, brand-3 ou neutral." },
      { prop: "editable", type: "boolean", default: "true", text: "Lecture seule si false." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "video-room",
    section: "ecrans",
    sub: "col-messagerie",
    title: "Classe virtuelle",
    lead: "Une salle de cours en ligne : la barre du haut (titre, horloge, nombre de présents, rapport de connexion), la scène (l'écran partagé ou la personne qui parle), le rail des vignettes, le panneau de discussion ou des participants, et la barre de commandes.",
    origin:
      "Refait d'après la classe virtuelle d'une ancienne app : sans verre dépoli ni panneaux givrés, un rapport de connexion calculé sur les vraies connexions, et aucune dépendance média imposée (branche ton SDK vidéo sur les vignettes).",
    usage: `import { VideoRoom } from "@/components/dahomey/refined/video-room"

<VideoRoom
  title="Comptabilité de base · séance 4"
  me="u-awa"
  startedAt={start}
  participants={[{ id: "u-awa", name: "Awa Houngbo", muted: true, sessions: [{ join, leave }] }]}
  screen={{ by: "Mariam Sossou", image: "/slides/4.webp", alt: "…" }}
/>`,
    a11y: [
      "La barre de commandes est une toolbar de boutons à bascule nommés (micro, caméra, main levée, discussion, participants).",
      "Chaque vignette dit le nom et l'état (« micro coupé », « parle », « main levée ») ; le cadre de couleur n'est qu'un rappel.",
      "Le rapport est une fenêtre modale avec un vrai tableau (en-têtes de colonnes et de lignes).",
      "Sous prefers-reduced-motion, la parole de démonstration ne tourne pas.",
    ],
    api: [
      { prop: "title / startedAt / endedAt", type: "string / number / number", text: "Le titre, le début et (pour le rapport) la fin de la séance." },
      { prop: "participants", type: "{ id, name, role?, picture?, muted?, hand?, host?, sessions?, quality? }[]", text: "Les présents ; sessions : leurs connexions { join, leave }." },
      { prop: "me", type: "string", text: "L'id du participant courant." },
      { prop: "screen", type: "{ by, image, alt }", text: "Un écran partagé sur la scène." },
      { prop: "messages / speakingId / onLeave", type: "RoomMessage[] / string / () => void", text: "La discussion, qui parle (contrôlé), le bouton Quitter." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "review-stars",
    section: "ecrans",
    sub: "f-notation",
    title: "Avis et étoiles",
    lead: "Trois pièces : des étoiles à afficher (fractions comprises), une note à donner en cinq boutons radio avec un mot par valeur, et une liste d'avis avec la moyenne, la répartition qui filtre, le badge d'achat vérifié, « Utile » et la réponse de l'équipe.",
    origin: "Refait d'après les avis d'une ancienne app : répartition cliquable, notes au clavier, réponse de l'équipe en retrait et non en encadré coloré.",
    usage: `import { ReviewList, StarRating, Stars } from "@/components/dahomey/refined/review-stars"

<StarRating labels={["Décevant", "Moyen", "Bien", "Très bien", "Excellent"]} onValueChange={rate} />
<Stars value={4.6} />
<ReviewList reviews={reviews} />`,
    a11y: [
      "StarRating est un radiogroup : une tabulation, les flèches changent la note ; chaque étoile est nommée (« 4 étoiles, Très bien »).",
      "Stars est une image nommée « 4,6 sur 5 ».",
      "Chaque barre de répartition est un bouton à bascule qui filtre ; « Utile » est un bouton à bascule avec son compte.",
    ],
    api: [
      { prop: "Stars value / size", type: "number", default: "— / 14", text: "La note (0 à 5) et la taille." },
      { prop: "StarRating value / defaultValue / onValueChange", type: "number", text: "La note donnée (contrôlée ou non)." },
      { prop: "StarRating labels", type: "[string × 5]", text: "Un mot par valeur." },
      { prop: "ReviewList reviews", type: "{ id, author, rating, date, title?, text, verified?, helpful?, reply? }[]", text: "Les avis." },
      LOCALE,
      CLASS,
    ],
  },
  {
    slug: "public-schedule",
    section: "ecrans",
    sub: "c-evenements",
    title: "Planning public du mois",
    lead: "Le calendrier public des sessions d'un mois : changement de mois, filtres par thème, une bande des jours du mois où les jours à session sont marqués, puis les sessions par jour avec heure, durée, lieu (sur place ou à distance), jauge de places et lien d'inscription.",
    origin:
      "Refait d'après le planning public du catalogue d'une ancienne app : places restantes lisibles (« Plus que 2 places », « Complet »), liste d'attente pour les sessions pleines, saut au jour.",
    usage: `import { PublicSchedule } from "@/components/dahomey/refined/public-schedule"

<PublicSchedule
  sessions={[{ id: "s1", title: "Comptabilité de base", category: "Gestion", start: "2027-01-06T09:00", duration: "3 jours", place: "Cotonou", seats: 12, seatsLeft: 5, href: "/s1" }]}
  waitlistHref={(s) => \`/attente/\${s.id}\`}
/>`,
    a11y: [
      "Le mois affiché est lu poliment quand il change ; les flèches de mois sont nommées.",
      "La bande des jours est une navigation : seuls les jours à session sont des boutons (« Aller au mercredi 6 janvier »), qui posent le focus sur leur groupe.",
      "Les places sont dites en mots (« 2 places libres sur 20 ») ; chaque lien d'inscription porte le titre de sa session.",
    ],
    api: [
      { prop: "sessions", type: "{ id, title, category, start, duration, place, remote?, seats, seatsLeft, href }[]", text: "Les sessions ; start en ISO local." },
      { prop: "defaultMonth", type: "{ year, month }", text: "Le mois de départ (month 0 = janvier) ; celui de la première session sinon." },
      { prop: "waitlistHref", type: "(session) => string", text: "La liste d'attente d'une session complète." },
      LOCALE,
      CLASS,
    ],
  },
];
