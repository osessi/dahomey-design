/*
 * The map components: every item, its files and its page content. One source
 * for the registry (scripts/maps-sync.mjs writes registry-maps.json from it),
 * the /cartes catalogue, the item pages, the sidebar count and the sitemap.
 * The maps themselves (map-<id>) are generated data, served one by one by
 * app/r/[name]. Pure data: Node reads this file directly, so no imports and
 * no path aliases.
 */

export type MapProp = { prop: string; type: string; default?: string; text: string };

export type MapItem = {
  /** Registry name, page slug and demo file name. */
  slug: string;
  title: string;
  registryTitle: string;
  /** The shared core is not a component. */
  core?: boolean;
  summary: string;
  lead: string;
  description: string;
  /** Files under registry/dahomey/ui/maps/. */
  files: string[];
  /** Other map items it needs. */
  needs: string[];
  /** npm packages. */
  dependencies: string[];
  /** npm packages needed only to type-check (installed as devDependencies). */
  devDependencies?: string[];
  tags: string[];
  api: MapProp[];
  a11y: string[];
};

const DATA_PROP: MapProp = { prop: "data", type: "MapData", text: "La carte : un élément map-<id> installé (map-bj, map-world, map-west-africa…)." };
const PROJECTION_PROP: MapProp = { prop: "projection", type: '"equal-earth" | "mercator" | "orthographic"', default: '"equal-earth"', text: "Equal Earth centrée sur la carte, Mercator (nord en haut) ou globe." };
const LIST_A11Y = "Sous la carte, « Voir sous forme de liste » donne les mêmes informations en texte : c'est l'alternative à la carte.";
const KEYS_A11Y = "Chaque région reçoit le focus : Tab entre dans la carte, les flèches passent à la région voisine dans la direction choisie, Début et Fin vont à la première et à la dernière.";
const ZOOM_A11Y = "Zoom au clavier avec + et −, 0 pour recadrer ; boutons Zoomer, Dézoomer et Recadrer nommés.";

export const MAP_ITEMS: MapItem[] = [
  {
    slug: "map-core",
    title: "Socle cartes",
    registryTitle: "Map core",
    core: true,
    summary: "Format des cartes, projections, ajustement au cadre, classes de choroplèthe et regroupement de points.",
    lead: "Ce que toute la famille partage : le format d'une carte (TopoJSON en longitude et latitude), les trois projections centrées sur la carte, l'ajustement au cadre, le décodage des régions et des frontières, les classes de valeurs, l'échelle des cercles et le regroupement des points proches. Sans React, utilisable côté serveur et dans les tests.",
    description:
      "Shared model of the map family: the MapData format (TopoJSON in WGS 84 with regions and neighbouring land, from Natural Earth), oblique Equal Earth, Mercator and orthographic projections centred on the map, fitting to a frame, decoding regions and borders, quantile and equal-interval classes with flat theme fills, square-root bubble scale, great-circle interpolation and screen-space point clustering. No React.",
    files: ["map-core.ts"],
    needs: [],
    dependencies: ["d3-geo", "topojson-client"],
    devDependencies: ["@types/d3-geo", "@types/topojson-client", "@types/topojson-specification", "@types/geojson"],
    tags: ["map", "geo", "projection", "topojson", "natural earth"],
    api: [
      { prop: "decodeMap(data)", type: "DecodedMap", text: "Régions (GeoJSON), terres voisines et frontières partagées, décodées une fois." },
      { prop: "fittedProjection(data, kind, w, h)", type: "GeoProjection", text: "La projection centrée sur la carte et ajustée au cadre." },
      { prop: "classBreaks(values, n, method)", type: "number[]", text: "Bornes de n classes, par quantiles ou intervalles égaux." },
      { prop: "classFill(i, n)", type: "string", text: "Aplat de la classe i : l'accent du thème mélangé à la couleur des terres." },
      { prop: "clusterPoints(points, radius)", type: "Cluster[]", text: "Regroupe les points plus proches que radius pixels." },
    ],
    a11y: ["Pas d'interface : les composants de la famille portent l'accessibilité."],
  },
  {
    slug: "map",
    title: "Carte",
    registryTitle: "Map",
    summary: "La carte de base : régions, pays voisins, zoom et déplacement, focus clavier d'une région à l'autre.",
    lead: "Les régions d'une carte et les terres voisines en aplats du thème. On zoome avec Ctrl ou ⌘ et la molette, en pinçant, d'un double clic ou avec les boutons, puis on déplace en glissant. Au clavier, les flèches passent d'une région à la région voisine. Les autres composants s'y posent comme des calques.",
    description:
      "Base map: regions and neighbouring land as flat theme fills, oblique Equal Earth, Mercator or a draggable globe; pan and zoom (drag, Ctrl/⌘ + wheel, pinch, double click, buttons, + − 0 keys) with a short tween; keyboard focus that moves to the nearest region in the arrow's direction; region names where they fit; a hover state shared with layers and the tooltip; and a list of the regions as an alternative to the drawing. Layers (markers, bubbles, flows) draw in map units through useMap().",
    files: ["map.tsx"],
    needs: ["map-core"],
    dependencies: ["d3-geo"],
    tags: ["map", "carte", "zoom", "pan", "keyboard"],
    api: [
      DATA_PROP,
      PROJECTION_PROP,
      { prop: "zoomable", type: "boolean", default: "true", text: "Zoom et déplacement, avec les boutons dans le coin." },
      { prop: "labels", type: "boolean", default: "false", text: "Nom des régions là où il tient, selon le zoom." },
      { prop: "regionFill", type: "(region) => string | undefined", text: "Couleur d'une région ; sans valeur, la couleur des terres." },
      { prop: "regionMode", type: '"focus" | "button" | "select"', default: '"focus"', text: "Régions seulement focalisables, boutons, ou options d'une sélection multiple." },
      { prop: "onRegionClick", type: "(region) => void", text: "Clic, Entrée ou Espace sur une région." },
      { prop: "list", type: "ReactNode | false", text: "Contenu de l'alternative en liste ; false pour l'ôter." },
      { prop: "children", type: "ReactNode", text: "Calques dessinés au-dessus : marqueurs, bulles, flux, infobulle." },
    ],
    a11y: [KEYS_A11Y, ZOOM_A11Y, LIST_A11Y, "La carte est un groupe nommé ; ses régions sont une liste, des boutons ou les options d'une liste à choix multiples selon le mode."],
  },
  {
    slug: "map-tooltip",
    title: "Infobulle de carte",
    registryTitle: "Map tooltip",
    summary: "Suit le pointeur sur une région, un marqueur ou une bulle, et reste sur la région qui a le focus.",
    lead: "Le nom et la valeur de ce qu'on survole, au plus près du pointeur, sans sortir du cadre. Au clavier, elle s'ancre sur la région qui a le focus. Son contenu se remplace par une fonction.",
    description:
      "Map tooltip: follows the pointer over a region, marker, bubble or flow, and anchors on the region that has keyboard focus; stays inside the frame and flips below near the top. Default content is the title and a detail line; pass a render function for custom content. Hidden from assistive technologies because the focused element's name already carries the same text.",
    files: ["map-tooltip.tsx"],
    needs: ["map"],
    dependencies: [],
    tags: ["map", "tooltip", "hover"],
    api: [{ prop: "children", type: "(hover: MapHover) => ReactNode", text: "Contenu sur mesure ; par défaut le titre et la ligne de détail." }],
    a11y: ["Masquée des technologies d'assistance : elle répète le nom accessible de l'élément qui a le focus.", "Au clavier, elle s'ancre sur la région qui a le focus."],
  },
  {
    slug: "choropleth",
    title: "Choroplèthe",
    registryTitle: "Choropleth",
    summary: "Chaque région colorée selon sa valeur, avec une légende par classes qui met une classe en avant.",
    lead: "Les valeurs par région en aplats de l'accent du thème, du plus clair au plus plein. La légende donne les bornes de chaque classe ; la survoler ou l'activer met ses régions en avant. La liste sous la carte est un tableau trié par valeur.",
    description:
      "Choropleth: regions filled by the class of their value (quantiles or equal intervals, 2 to 9 classes) in flat steps of the theme accent; a legend of classes with their ranges, where pointing at or pressing a class brings its regions forward; « Sans donnée » for missing values; tooltip with the formatted value; and a table of regions sorted by value as the list alternative.",
    files: ["choropleth.tsx"],
    needs: ["map", "map-tooltip"],
    dependencies: [],
    tags: ["map", "choropleth", "legend", "data", "statistics"],
    api: [
      DATA_PROP,
      { prop: "values", type: "Record<string, number | null>", text: "Valeur par identifiant de région (ISO 3166-2, ou ISO 3166-1 pour les pays)." },
      { prop: "classes", type: "number", default: "5", text: "Nombre de classes, de 2 à 9." },
      { prop: "method", type: '"quantile" | "equal"', default: '"quantile"', text: "Quantiles ou intervalles égaux." },
      { prop: "format", type: "(value) => string", text: "Écriture des valeurs ; nombres à la française par défaut." },
      { prop: "legendTitle", type: "string", default: '"Valeur"', text: "Titre de la légende et de la colonne des valeurs." },
      { prop: "note", type: "ReactNode", text: "Ligne sous la légende : la source, ou « Données d'exemple »." },
    ],
    a11y: ["Le nom de chaque région donne sa valeur : « Littoral : 12,4 ».", "Les classes de la légende sont des boutons à bascule (aria-pressed).", LIST_A11Y, KEYS_A11Y],
  },
  {
    slug: "map-markers",
    title: "Marqueurs",
    registryTitle: "Map markers",
    summary: "Des points sur la carte, regroupés quand ils se touchent ; un groupe zoome sur ses membres.",
    lead: "Villes, bureaux, événements. Les points trop proches se regroupent en une pastille qui donne leur nombre ; un clic zoome sur le groupe. Les noms se placent à côté des points qui ont la place, les plus importants d'abord. Les marqueurs gardent leur taille quand on zoome.",
    description:
      "Map markers: points by longitude and latitude, gathered into clusters when closer than a pixel radius (biggest first), a cluster zooms onto its members when pressed; major points drawn as a ring; labels placed beside markers where they do not collide, by weight; constant size under zoom; large touch targets; roving focus with the arrows, Enter to open.",
    files: ["map-markers.tsx"],
    needs: ["map"],
    dependencies: [],
    tags: ["map", "markers", "cluster", "points", "places"],
    api: [
      { prop: "markers", type: "MapMarker[]", text: "{ id, name, lon, lat, detail?, major?, weight? }." },
      { prop: "cluster", type: "boolean", default: "true", text: "Regroupe les marqueurs proches." },
      { prop: "radius", type: "number", default: "26", text: "Distance de regroupement, en pixels." },
      { prop: "labels", type: "boolean", default: "false", text: "Noms à côté des marqueurs, là où ils tiennent." },
      { prop: "onSelect", type: "(marker) => void", text: "Clic ou Entrée sur un marqueur." },
    ],
    a11y: ["Les marqueurs forment un groupe nommé avec un seul arrêt de tabulation ; les flèches passent de l'un à l'autre. Chacun est une image nommée, ou un bouton avec onSelect.", "Un groupe se nomme « 3 lieux : … Zoomer sur ce groupe ».", "Cible tactile d'au moins 28 pixels."],
  },
  {
    slug: "region-select",
    title: "Sélection de régions",
    registryTitle: "Region select",
    summary: "Choisir des régions d'un clic sur la carte, ou dans la liste à cocher ; un maximum si besoin.",
    lead: "Un clic ajoute ou retire une région. La même sélection se fait dans la liste à cocher sous la carte. Contrôlée ou non, avec un maximum facultatif (1 pour un choix unique).",
    description:
      "Region select: click (or Enter, Space) to add or remove regions; the regions are the options of a multi-select listbox; a live summary of the selection with a clear button; the same choice from a checkbox list under the map; controlled (value) or uncontrolled (defaultValue), with an optional maximum (1 for a single choice).",
    files: ["region-select.tsx"],
    needs: ["map", "map-tooltip"],
    dependencies: [],
    tags: ["map", "select", "form", "regions", "multi-select"],
    api: [
      DATA_PROP,
      { prop: "value / defaultValue", type: "string[]", text: "Identifiants des régions choisies." },
      { prop: "onValueChange", type: "(value: string[]) => void", text: "À chaque ajout ou retrait." },
      { prop: "max", type: "number", text: "Nombre maximum de régions ; 1 pour un choix unique." },
    ],
    a11y: ["Les régions sont les options d'une liste à choix multiples (role listbox, aria-multiselectable, aria-selected).", "Le résumé de la sélection est annoncé (aria-live).", "La liste à cocher sous la carte permet le même choix sans la carte.", KEYS_A11Y],
  },
  {
    slug: "bubble-map",
    title: "Carte à bulles",
    registryTitle: "Bubble map",
    summary: "Des cercles proportionnels à une valeur, avec une légende des tailles.",
    lead: "La surface de chaque cercle suit sa valeur. Les plus grands sont dessinés d'abord pour laisser les petits visibles. La légende montre trois tailles de référence ; la liste est un tableau trié.",
    description:
      "Bubble map: proportional circles whose area follows the value (square-root scale), largest drawn first so small ones stay on top, constant size under zoom, a size legend with three round reference values, tooltip with the formatted value, and a table sorted by value as the list alternative.",
    files: ["bubble-map.tsx"],
    needs: ["map", "map-tooltip"],
    dependencies: [],
    tags: ["map", "bubble", "proportional symbols", "data"],
    api: [
      DATA_PROP,
      { prop: "bubbles", type: "Bubble[]", text: "{ id, name, lon, lat, value }." },
      { prop: "maxRadius", type: "number", default: "28", text: "Rayon du plus grand cercle, en pixels." },
      { prop: "legendTitle", type: "string", default: '"Valeur"', text: "Titre de la légende et de la colonne des valeurs." },
    ],
    a11y: ["Les bulles sont décoratives pour les technologies d'assistance ; le tableau sous la carte donne chaque lieu et sa valeur.", KEYS_A11Y],
  },
  {
    slug: "globe",
    title: "Globe",
    registryTitle: "Globe",
    summary: "Un globe qui tourne seul, qu'on fait tourner en le faisant glisser ; immobile si l'animation est réduite.",
    lead: "Le monde en projection orthographique, qui tourne lentement. On le fait tourner en le faisant glisser, avec un peu d'élan, ou avec les flèches. Un bouton met en pause. Il ne s'anime que visible à l'écran, et reste immobile si l'utilisateur réduit les animations.",
    description:
      "Globe: orthographic world that turns slowly on its own, spins when dragged (with inertia) or with the arrow keys, pauses with a button, highlights regions in the accent and shows markers on the visible side only. It animates only while on screen and while the page is visible, and stays still under prefers-reduced-motion. Updated in place each frame, without a React render.",
    files: ["globe.tsx"],
    needs: ["map-core"],
    dependencies: ["d3-geo"],
    tags: ["map", "globe", "orthographic", "3d", "rotate"],
    api: [
      { prop: "data", type: "MapData", text: "La carte du monde (map-world)." },
      { prop: "highlight", type: "string[]", text: "Régions remplies de l'accent, par identifiant." },
      { prop: "markers", type: "GlobeMarker[]", text: "{ name, lon, lat } : visibles seulement sur la face avant." },
      { prop: "center", type: "[lon, lat]", default: "[0, 12]", text: "Ce que le globe montre d'abord." },
      { prop: "speed", type: "number", default: "6", text: "Degrés par seconde ; 0 pour un globe immobile." },
    ],
    a11y: ["Le globe est une image nommée qui reçoit le focus ; les flèches le tournent, Maj pour aller plus vite.", "Bouton Pause pour arrêter la rotation automatique (WCAG 2.2.2).", "Sous prefers-reduced-motion, aucune rotation automatique.", "La liste sous le globe donne les régions en évidence et les marqueurs."],
  },
  {
    slug: "flow-map",
    title: "Carte de flux",
    registryTitle: "Flow map",
    summary: "Des arcs animés d'un lieu à l'autre, d'épaisseur proportionnelle, avec une flèche à l'arrivée.",
    lead: "Des trajets courbes entre deux lieux, plus épais quand la valeur est grande, avec une flèche à l'arrivée et une impulsion qui parcourt chaque arc. Sans animation si l'utilisateur la réduit. La liste est un tableau des flux.",
    description:
      "Flow map: curved arcs from origin to destination, width following the value (square root), an arrowhead at the end, and a pulse travelling along each arc (SVG, staggered); still under prefers-reduced-motion. Endpoints drawn once, tooltip on each arc, and a table of flows as the list alternative.",
    files: ["flow-map.tsx"],
    needs: ["map", "map-tooltip"],
    dependencies: [],
    tags: ["map", "flow", "arcs", "routes", "animation"],
    api: [
      DATA_PROP,
      { prop: "flows", type: "Flow[]", text: "{ from: { name, lon, lat }, to: { name, lon, lat }, value? }." },
      { prop: "valueTitle", type: "string", default: '"Valeur"', text: "Titre de la colonne des valeurs." },
      { prop: "duration", type: "number", default: "2.4", text: "Secondes pour qu'une impulsion parcoure un arc." },
    ],
    a11y: ["Les arcs sont décoratifs pour les technologies d'assistance ; le tableau sous la carte donne chaque flux.", "Sous prefers-reduced-motion, les arcs restent immobiles.", KEYS_A11Y],
  },
];

/** The components shown in the catalogue (the core is not one). */
export const MAP_COMPONENTS = MAP_ITEMS.filter((i) => !i.core);
export const MAP_COMPONENT_COUNT = MAP_COMPONENTS.length;
