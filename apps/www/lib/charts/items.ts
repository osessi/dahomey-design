/*
 * The charts family (« Graphiques »): one entry per registry item of registry-charts.json,
 * with its French copy, its API and its accessibility notes. items.test.ts checks this list
 * against the registry file.
 */
import type { ItemProp } from "@/components/site/item-docs";

export type ChartSection = "courbes" | "barres" | "circulaires" | "indicateurs" | "avances";

export const CHART_SECTIONS: { id: ChartSection; label: string }[] = [
  { id: "courbes", label: "Courbes" },
  { id: "barres", label: "Barres" },
  { id: "circulaires", label: "Circulaires" },
  { id: "indicateurs", label: "Indicateurs" },
  { id: "avances", label: "Avancés" },
];

export type ChartItem = {
  slug: string;
  section: ChartSection;
  title: string;
  lead: string;
  /** Import line and a minimal use, as shown on the item page. */
  usage: string;
  a11y: string[];
  api: ItemProp[];
};

const LABEL: ItemProp = { prop: "label", type: "string", text: "Nom accessible du graphique (« Revenus par mois »). Obligatoire." };
const SUMMARY: ItemProp = { prop: "summary", type: "string", default: "écrit d'après les données", text: "Résumé lu par les lecteurs d'écran avant le tableau des données." };
const FORMAT: ItemProp = {
  prop: "format",
  type: "NumberFormat | (value) => string",
  default: "fr-FR",
  text: "Format des valeurs : locale, décimales, préfixe, suffixe (« € », « % »), ou une fonction. Les axes utilisent la forme courte (« 12,5 k »).",
};
const CLASS: ItemProp = { prop: "className", type: "string", text: "Classes du conteneur." };

const CARTESIAN: ItemProp[] = [
  { prop: "data", type: "Datum[]", text: "Lignes de données, dans l'ordre de l'axe x : { mois: \"janv.\", visites: 1240 }." },
  { prop: "x", type: "string", text: "Clé de l'abscisse dans chaque ligne (une catégorie ou une date en texte)." },
  { prop: "series", type: "{ key; label; color?; dashed? }[]", text: "Séries tracées. Couleurs par défaut : --primary, --brand-2, --brand-3 puis deux teintes du texte. dashed pour une période précédente." },
  LABEL,
  SUMMARY,
  FORMAT,
  { prop: "formatX", type: "(value, index) => string", text: "Libellés de l'axe x et titre de l'infobulle." },
  { prop: "xLabel", type: "string", default: "x", text: "En-tête de la première colonne du tableau masqué." },
  { prop: "height", type: "number", default: "240", text: "Hauteur du tracé en px, légende non comprise. La largeur suit le conteneur." },
  { prop: "legend", type: "boolean", default: "dès 2 séries", text: "Légende au-dessus du tracé ; survoler un nom met sa série en avant." },
  { prop: "yAxis", type: "boolean", default: "true", text: "Graduations de l'axe des valeurs." },
  { prop: "reference", type: "{ value; label? }", text: "Ligne pointillée horizontale : un objectif, un seuil." },
];

const CART_A11Y = [
  "Le tracé est une zone focusable : les flèches gauche et droite passent d'un point à l'autre, Début et Fin vont aux extrémités, Échap ferme l'infobulle.",
  "Le point actif est annoncé dans une zone live polie (« mars : Revenus 12 400 €, Coûts 8 200 € »).",
  "Un résumé écrit d'après les données et un tableau masqué de toutes les valeurs accompagnent le dessin, qui est caché aux lecteurs d'écran.",
  "L'entrée animée ne se joue qu'une fois, à l'arrivée dans la vue, et pas du tout avec « réduire les animations ».",
];

export const CHART_ITEMS: ChartItem[] = [
  {
    slug: "chart-area",
    section: "courbes",
    title: "Aire",
    lead: "Une quantité dans le temps, l'aire unie sous la courbe pour le volume. Une ou plusieurs séries, empilées ou superposées, une série pointillée pour la période précédente.",
    usage: `import { AreaChart } from "@/components/dahomey/charts/chart-area"

<AreaChart
  label="Visites par jour"
  data={days}
  x="jour"
  series={[
    { key: "visites", label: "Visites" },
    { key: "avant", label: "Période précédente", dashed: true },
  ]}
/>`,
    a11y: CART_A11Y,
    api: [...CARTESIAN, { prop: "stacked", type: "boolean", default: "false", text: "Empile les séries ; l'infobulle donne alors le total." }, { prop: "curve", type: '"monotone" | "linear" | "step"', default: '"monotone"', text: "Forme de la courbe." }, CLASS],
  },
  {
    slug: "chart-line",
    section: "courbes",
    title: "Courbes",
    lead: "Des tendances à comparer : plusieurs séries, des pointillés pour une prévision, des points et une ligne d'objectif.",
    usage: `import { LineChart } from "@/components/dahomey/charts/chart-line"

<LineChart
  label="Temps de réponse"
  data={weeks}
  x="semaine"
  series={[{ key: "p50", label: "Médiane" }, { key: "p95", label: "95e centile" }]}
  format={{ suffix: " ms" }}
  reference={{ value: 300, label: "Objectif 300 ms" }}
/>`,
    a11y: CART_A11Y,
    api: [...CARTESIAN, { prop: "curve", type: '"monotone" | "linear" | "step"', default: '"monotone"', text: "Forme des courbes." }, { prop: "dots", type: "boolean", default: "false", text: "Un point sur chaque valeur." }, CLASS],
  },
  {
    slug: "chart-bar",
    section: "barres",
    title: "Barres",
    lead: "Des valeurs par catégorie ou par période, groupées côte à côte ou empilées avec une fine couture. La colonne survolée ressort, les autres s'effacent.",
    usage: `import { BarChart } from "@/components/dahomey/charts/chart-bar"

<BarChart
  label="Inscriptions par canal"
  data={months}
  x="mois"
  stacked
  series={[
    { key: "direct", label: "Direct" },
    { key: "recherche", label: "Recherche" },
    { key: "partenaires", label: "Partenaires" },
  ]}
/>`,
    a11y: [...CART_A11Y.slice(0, 1), "En mode empilé, l'infobulle et l'annonce donnent chaque segment et le total.", ...CART_A11Y.slice(1)],
    api: [...CARTESIAN, { prop: "stacked", type: "boolean", default: "false", text: "Empile les séries au lieu de les grouper côte à côte." }, CLASS],
  },
  {
    slug: "bar-list",
    section: "barres",
    title: "Liste à barres",
    lead: "Un classement (pages, pays, sources) où chaque ligne est sa propre barre, avec la valeur et sa part à droite. Les lignes peuvent être des liens.",
    usage: `import { BarList } from "@/components/dahomey/charts/bar-list"

<BarList
  label="Pages les plus vues"
  headings={["Page", "Visites"]}
  share
  items={[
    { label: "/tarifs", value: 4820, href: "/tarifs" },
    { label: "/docs/installation", value: 3110 },
  ]}
/>`,
    a11y: [
      "C'est une vraie liste : chaque ligne est lue avec son nom, sa valeur et sa part.",
      "Avec href, la ligne entière est un lien, avec un anneau de focus visible.",
      "Les barres poussent une à une à l'arrivée dans la vue, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "items", type: "{ label; value; href?; icon? }[]", text: "Lignes du classement." },
      { prop: "label", type: "string", text: "Nom accessible de la liste." },
      FORMAT,
      { prop: "share", type: "boolean", default: "false", text: "Affiche la part de chaque ligne dans le total." },
      { prop: "sort", type: "boolean", default: "true", text: "Trie du plus grand au plus petit." },
      { prop: "limit", type: "number", text: "Nombre de lignes affichées au plus." },
      { prop: "headings", type: "[string, string]", text: "En-têtes des deux colonnes." },
      { prop: "color", type: "string", default: "var(--primary)", text: "Couleur des barres (teinte unie à 17 %)." },
      CLASS,
    ],
  },
  {
    slug: "chart-donut",
    section: "circulaires",
    title: "Anneau",
    lead: "Les parts d'un tout en un anneau fin aux segments arrondis et espacés, le total au centre et une légende dont les pourcentages font toujours 100.",
    usage: `import { DonutChart } from "@/components/dahomey/charts/chart-donut"

<DonutChart
  label="Visites par canal"
  data={[
    { label: "Recherche", value: 18420 },
    { label: "Direct", value: 12230 },
    { label: "Réseaux", value: 6140 },
  ]}
/>`,
    a11y: [
      "L'anneau est une zone focusable : les flèches passent d'un segment à l'autre, le centre affiche le segment choisi et une zone live l'annonce avec sa part.",
      "Un résumé et un tableau masqué (segment, valeur, part) remplacent le dessin pour les lecteurs d'écran.",
      "Les parts sont arrondies au plus fort reste : leur somme fait exactement 100 %.",
      "L'anneau se déploie une fois à l'arrivée dans la vue, pas du tout avec « réduire les animations ».",
    ],
    api: [
      { prop: "data", type: "{ label; value; color? }[]", text: "Segments, dans l'ordre du tracé (sens horaire depuis midi)." },
      LABEL,
      SUMMARY,
      FORMAT,
      { prop: "totalLabel", type: "string", default: "« Total »", text: "Mot sous le total au centre." },
      { prop: "size", type: "number", default: "200", text: "Diamètre de l'anneau en px ; il rétrécit pour tenir." },
      { prop: "thickness", type: "number", default: "0.2", text: "Épaisseur en part du rayon." },
      { prop: "legend", type: '"auto" | "below" | false', default: '"auto"', text: "Légende à côté dès 480 px de large, sinon dessous." },
      CLASS,
    ],
  },
  {
    slug: "chart-radial",
    section: "circulaires",
    title: "Anneaux concentriques",
    lead: "Des anneaux de progression emboîtés, un par élément, chacun sur sa propre piste. Pour des objectifs : « 82 % de la cible ».",
    usage: `import { RadialChart } from "@/components/dahomey/charts/chart-radial"

<RadialChart
  label="Objectifs du trimestre"
  max={100}
  format={{ suffix: " %" }}
  data={[
    { label: "Ventes", value: 82 },
    { label: "Rétention", value: 64 },
    { label: "Satisfaction", value: 91 },
  ]}
/>`,
    a11y: [
      "Zone focusable : les flèches passent d'un anneau à l'autre, annoncé avec sa valeur.",
      "Résumé et tableau masqué, avec la part de l'objectif quand max est donné.",
      "Les anneaux se remplissent à l'arrivée dans la vue, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "data", type: "{ label; value; color? }[]", text: "Un anneau par élément, de l'extérieur vers l'intérieur." },
      LABEL,
      SUMMARY,
      { prop: "max", type: "number", default: "la plus grande valeur", text: "Valeur d'un anneau plein. Donnée, la part de l'objectif s'ajoute au résumé et au tableau." },
      FORMAT,
      { prop: "size", type: "number", default: "200", text: "Diamètre en px." },
      { prop: "center", type: "ReactNode", text: "Contenu au centre." },
      { prop: "legend", type: '"auto" | "below" | false', default: '"auto"', text: "Légende à côté dès 440 px, sinon dessous." },
      CLASS,
    ],
  },
  {
    slug: "chart-radar",
    section: "circulaires",
    title: "Radar",
    lead: "Plusieurs dimensions sur des rayons, un polygone uni par série sur une toile fine. Pour comparer des profils.",
    usage: `import { RadarChart } from "@/components/dahomey/charts/chart-radar"

<RadarChart
  label="Compétences de l'équipe"
  data={skills}
  x="competence"
  series={[{ key: "equipe", label: "Équipe" }, { key: "cible", label: "Cible" }]}
  max={5}
/>`,
    a11y: [
      "Zone focusable : les flèches parcourent les rayons, l'infobulle et la zone live donnent la valeur de chaque série.",
      "Le résumé cite, pour chaque série, la dimension la plus haute et la plus basse ; le tableau masqué donne tout.",
      "Les polygones partent du centre à l'arrivée dans la vue, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "data", type: "Datum[]", text: "Une ligne par rayon (au moins trois)." },
      { prop: "x", type: "string", text: "Clé du nom du rayon." },
      { prop: "series", type: "{ key; label; color? }[]", text: "Séries tracées." },
      LABEL,
      SUMMARY,
      FORMAT,
      { prop: "max", type: "number", default: "arrondi des données", text: "Valeur au bord de la toile." },
      { prop: "height", type: "number", default: "300", text: "Hauteur en px." },
      { prop: "legend", type: "boolean", default: "dès 2 séries", text: "Légende au-dessus." },
      CLASS,
    ],
  },
  {
    slug: "kpi-tile",
    section: "indicateurs",
    title: "Tuile KPI",
    lead: "Un chiffre clé, son évolution sur la période précédente et sa tendance récente en sparkline. Le chiffre défile jusqu'à sa valeur à l'arrivée dans la vue.",
    usage: `import { KpiTile } from "@/components/dahomey/charts/kpi-tile"

<KpiTile
  label="Revenus"
  value={48250}
  previous={42900}
  format={{ suffix: " €" }}
  trend={[31, 34, 33, 38, 41, 40, 45, 48]}
/>`,
    a11y: [
      "Les lecteurs d'écran lisent la valeur finale et l'évolution en toutes lettres (« en hausse de 12,5 % vs période précédente »), jamais les chiffres qui défilent.",
      "La hausse n'est pas dite que par la couleur : une flèche et le signe l'accompagnent.",
      "Avec « réduire les animations », la valeur s'affiche tout de suite.",
    ],
    api: [
      { prop: "label", type: "string", text: "Nom du chiffre." },
      { prop: "value", type: "number", text: "Valeur actuelle." },
      { prop: "previous", type: "number", text: "Valeur de la période précédente : l'évolution en est calculée." },
      { prop: "change", type: "number", text: "Évolution déjà calculée, en ratio (0,12 = +12 %). Prioritaire sur previous." },
      { prop: "invert", type: "boolean", default: "false", text: "Plus bas, c'est mieux (attrition, délai) : une baisse est alors une bonne nouvelle." },
      { prop: "trend", type: "number[]", text: "Valeurs récentes, de la plus ancienne à la plus récente, en sparkline." },
      FORMAT,
      { prop: "hint", type: "string", default: "« vs période précédente »", text: "Texte après l'évolution." },
      { prop: "icon", type: "ReactNode", text: "Icône en haut à droite." },
      { prop: "countUp", type: "boolean", default: "true", text: "Fait défiler la valeur depuis zéro à l'arrivée dans la vue." },
      CLASS,
    ],
  },
  {
    slug: "sparkline",
    section: "indicateurs",
    title: "Sparkline",
    lead: "Une tendance de la taille d'un mot, pour une tuile ou une ligne de tableau : une courbe, une aire unie, un point sur la dernière valeur.",
    usage: `import { Sparkline } from "@/components/dahomey/charts/sparkline"

<Sparkline values={[12, 18, 15, 22, 27, 25, 31]} label="Ventes : de 12 à 31 en 7 jours" className="h-8 w-28" />`,
    a11y: [
      "Avec label, c'est une image nommée ; sans label, elle est décorative et cachée aux lecteurs d'écran.",
      "La courbe se dessine de gauche à droite une fois, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "values", type: "number[]", text: "Valeurs dans l'ordre du temps (au moins deux)." },
      { prop: "label", type: "string", text: "Texte accessible ; sans lui, la sparkline est décorative." },
      { prop: "color", type: "string", default: "var(--primary)", text: "Couleur de la courbe." },
      { prop: "area", type: "boolean", default: "true", text: "Aire unie sous la courbe." },
      { prop: "dot", type: "boolean", default: "true", text: "Point sur la dernière valeur." },
      { prop: "baseline", type: "boolean", default: "false", text: "Ligne pointillée au niveau de la première valeur." },
      { prop: "className", type: "string", default: "h-8 w-24", text: "Taille : la sparkline remplit sa boîte." },
    ],
  },
  {
    slug: "progress-ring",
    section: "indicateurs",
    title: "Anneau de progression",
    lead: "Une valeur dans un anneau, avec le pourcentage ou ton propre contenu au centre. Pour un profil complété, un cours suivi, un quota.",
    usage: `import { ProgressRing } from "@/components/dahomey/charts/progress-ring"

<ProgressRing value={12} max={20} label="Leçons suivies" valueText="12 leçons sur 20" />`,
    a11y: [
      "Rôle progressbar avec aria-valuenow, aria-valuemax et un texte de valeur (« 12 leçons sur 20 »).",
      "L'anneau se remplit à l'arrivée dans la vue, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "value", type: "number", text: "Avancement, de 0 à max." },
      { prop: "max", type: "number", default: "100", text: "Valeur d'un anneau plein." },
      { prop: "label", type: "string", text: "Nom accessible." },
      { prop: "size", type: "number", default: "72", text: "Diamètre en px." },
      { prop: "thickness", type: "number", default: "7", text: "Épaisseur du trait en px." },
      { prop: "color", type: "string", default: "var(--primary)", text: "Couleur du remplissage." },
      { prop: "valueText", type: "string", default: "le pourcentage", text: "Texte lu à la place du pourcentage." },
      { prop: "children", type: "ReactNode | null", default: "le pourcentage", text: "Contenu au centre ; null pour un anneau nu." },
      CLASS,
    ],
  },
  {
    slug: "gauge",
    section: "indicateurs",
    title: "Jauge",
    lead: "Un score sur un arc de 240°, la piste coupée aux seuils, un repère sur la valeur et le chiffre au centre avec le nom de sa tranche.",
    usage: `import { Gauge } from "@/components/dahomey/charts/gauge"

<Gauge
  label="Score de santé"
  value={72}
  bands={[
    { to: 50, label: "Fragile" },
    { to: 80, label: "Correct" },
    { to: 100, label: "Excellent" },
  ]}
/>`,
    a11y: [
      "Rôle meter avec le minimum, le maximum, la valeur et un texte qui nomme la tranche (« 72, Correct »).",
      "La tranche est écrite sous le chiffre : elle ne repose pas sur la couleur.",
      "L'arc balaie jusqu'à la valeur à l'arrivée dans la vue, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "value", type: "number", text: "Valeur affichée." },
      { prop: "min / max", type: "number", default: "0 / 100", text: "Bornes de l'arc." },
      { prop: "label", type: "string", text: "Nom accessible." },
      { prop: "bands", type: "{ to; label }[]", text: "Tranches dans l'ordre : la piste est coupée à chaque seuil et la tranche de la valeur est nommée." },
      FORMAT,
      { prop: "caption", type: "string", default: "la tranche", text: "Texte sous le chiffre." },
      { prop: "color", type: "string", default: "var(--primary)", text: "Couleur de l'arc de valeur." },
      { prop: "size", type: "number", default: "240", text: "Largeur en px ; elle rétrécit pour tenir." },
      CLASS,
    ],
  },
  {
    slug: "heatmap",
    section: "avances",
    title: "Calendrier d'activité",
    lead: "L'activité jour par jour sur des semaines, façon GitHub : cinq niveaux de la couleur du thème, mois et jours, légende, infobulle par jour.",
    usage: `import { Heatmap } from "@/components/dahomey/charts/heatmap"

<Heatmap
  label="Publications par jour"
  data={days} // [{ date: "2026-12-03", value: 4 }, …]
  valueLabel={(v) => \`\${v} publications\`}
/>`,
    a11y: [
      "Zone focusable : haut et bas changent de jour, gauche et droite de semaine, Début et Fin vont aux extrémités ; le jour est annoncé avec sa valeur.",
      "Le résumé donne le total, les jours actifs et le jour le plus haut ; le tableau masqué résume chaque mois au lieu de 365 lignes.",
      "Sur un écran étroit, la grille défile de côté et s'ouvre sur les semaines les plus récentes.",
      "Les colonnes apparaissent l'une après l'autre, sans animation avec « réduire les animations ».",
    ],
    api: [
      { prop: "data", type: "{ date: string | Date; value }[]", text: "Valeurs par jour (yyyy-MM-dd lu en date locale). Plusieurs entrées le même jour s'additionnent." },
      LABEL,
      SUMMARY,
      { prop: "from / to", type: "string | Date", default: "52 semaines jusqu'à la dernière date", text: "Période affichée." },
      FORMAT,
      { prop: "valueLabel", type: "(value) => string", text: "Mots de l'infobulle (« 12 publications »)." },
      { prop: "weekStartsOn", type: "0 | 1", default: "1", text: "Premier jour de la semaine (1 = lundi)." },
      { prop: "color", type: "string", default: "var(--primary)", text: "Couleur des niveaux." },
      { prop: "legend", type: "boolean", default: "true", text: "Légende « Moins … Plus »." },
      CLASS,
    ],
  },
  {
    slug: "sankey",
    section: "avances",
    title: "Sankey",
    lead: "Des flux entre étapes (sources, canaux, résultats) en liens unis teintés par leur origine, avec noms et totaux à côté des nœuds.",
    usage: `import { Sankey } from "@/components/dahomey/charts/sankey"

<Sankey
  label="Du visiteur au client"
  nodes={[{ id: "seo", label: "Recherche" }, { id: "essai", label: "Essai" }, { id: "client", label: "Client" }]}
  links={[
    { source: "seo", target: "essai", value: 1200 },
    { source: "essai", target: "client", value: 310 },
  ]}
/>`,
    a11y: [
      "Zone focusable : les flèches passent d'un flux à l'autre, annoncé avec sa valeur et sa part de l'origine ; les autres s'effacent.",
      "Le résumé donne les départs et le plus gros flux ; le tableau masqué liste chaque flux (depuis, vers, valeur).",
      "En dessous de minWidth, le diagramme défile de côté au lieu de s'écraser.",
    ],
    api: [
      { prop: "nodes", type: "{ id; label; color? }[]", text: "Étapes. Les sources prennent les couleurs du thème ; les autres, la couleur de leur plus gros apport." },
      { prop: "links", type: "{ source; target; value }[]", text: "Flux entre deux nœuds, par id." },
      LABEL,
      SUMMARY,
      FORMAT,
      { prop: "height", type: "number", default: "320", text: "Hauteur en px." },
      { prop: "minWidth", type: "number", default: "560", text: "Largeur sous laquelle le diagramme défile." },
      { prop: "nodeWidth / nodePadding", type: "number", default: "8 / 18", text: "Largeur des nœuds et espace entre eux." },
      CLASS,
    ],
  },
  {
    slug: "risk-matrix",
    section: "avances",
    title: "Matrice des risques",
    lead: "Vraisemblance × impact, le nombre de risques par case et trois niveaux de gravité. Vues inhérente, résiduelle et nette ; une case ouvre ses risques. D'après Probo (MIT).",
    usage: `import { RiskMatrix } from "@/components/dahomey/charts/risk-matrix"

<RiskMatrix
  risks={[
    { id: "1", name: "Fuite de données", inherentLikelihood: 4, inherentImpact: 5, residualLikelihood: 2, residualImpact: 4 },
  ]}
  renderRisk={(risk) => <a href={\`/risques/\${risk.id}\`}>{risk.name}</a>}
/>`,
    a11y: [
      "Chaque case qui contient des risques est un bouton nommé (« 2 risques, vraisemblance 4, impact 5, critique ») et à état pressé.",
      "Le choix de la vue est un groupe radio : les flèches passent d'une vue à l'autre.",
      "La liste des risques de la case choisie est une zone live ; le tableau masqué donne le nombre de risques de chaque case.",
      "La gravité est écrite dans le nom de chaque case et sous la grille : elle ne repose pas sur la couleur.",
    ],
    api: [
      { prop: "risks", type: "Risk[]", text: "Risques avec leurs notes inhérentes, résiduelles et nettes (de 1 à la taille de la matrice)." },
      { prop: "label", type: "string", default: "« Matrice des risques »", text: "Nom accessible." },
      { prop: "view / defaultView / onViewChange", type: '"inherent" | "residual" | "net"', default: '"inherent"', text: "Notes utilisées, contrôlées ou non." },
      { prop: "views", type: "RiskView[]", default: "les trois", text: "Vues proposées ; une seule masque le sélecteur." },
      { prop: "size", type: "{ rows; cols }", default: "5 × 5", text: "Taille de la matrice ; les seuils de gravité suivent." },
      { prop: "selected / onSelectedChange", type: "{ likelihood; impact } | null", text: "Case choisie, contrôlée ou non." },
      { prop: "renderRisk", type: "(risk) => ReactNode", text: "Rendu d'un risque dans la liste (un lien vers sa page)." },
      { prop: "locale", type: '"fr" | "en"', default: '"fr"', text: "Langue des libellés." },
      CLASS,
    ],
  },
];

export const CHART_COUNT = CHART_ITEMS.length;

export const chartHref = (slug: string) => `/graphiques/${slug}`;
