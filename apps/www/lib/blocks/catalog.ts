/*
 * The /blocs catalogue: layout blocks (headers, menus, footers) and the signature pieces
 * of the house style, each a registry item of registry-blocks.json. The one source for the
 * page, its counts and the sidebar.
 */

export const BLOCK_FAMILIES = ["navigation", "en-tetes", "pieds-de-page", "menus", "signatures"] as const;
export type BlockFamily = (typeof BLOCK_FAMILIES)[number];

export const BLOCK_FAMILY_LABELS: Record<BlockFamily, string> = {
  navigation: "Navigation",
  "en-tetes": "En-têtes",
  "pieds-de-page": "Pieds de page",
  menus: "Menus",
  signatures: "Signatures",
};

export type BlockEntry = {
  slug: string;
  title: string;
  family: BlockFamily;
  /** One or two sentences, in French, for the card. */
  lead: string;
  /** The main file, under registry/dahomey/ui/ (what the code tab shows). */
  file: string;
  /** Height of the live preview at desktop width, in pixels. */
  height: number;
  /** The width the preview opens at. */
  device?: "desktop" | "tablet" | "mobile";
};

export const BLOCKS: BlockEntry[] = [
  {
    slug: "floating-header",
    title: "En-tête flottant",
    family: "en-tetes",
    lead: "Marque, menu déroulant, liens et appel à l'action chanfreiné. Se resserre au défilement ; sous 768 px de large, les liens passent dans le menu burger.",
    file: "blocks/floating-header.tsx",
    height: 420,
  },
  {
    slug: "nav-dropdown",
    title: "Menu déroulant",
    family: "menus",
    lead: "Un déclencheur qui ouvre des liens décrits : survol à la souris, clic partout, fermeture au clic extérieur et à Échap. Le lien courant porte le losange.",
    file: "blocks/nav-dropdown.tsx",
    height: 380,
  },
  {
    slug: "mobile-menu",
    title: "Menu mobile",
    family: "menus",
    lead: "Un burger qui se replie en croix et ouvre des groupes de liens, qui glissent l'un après l'autre. Se ferme au choix, au clic extérieur et à Échap.",
    file: "blocks/mobile-menu.tsx",
    height: 460,
    device: "mobile",
  },
  {
    slug: "page-rails",
    title: "Rails de page",
    family: "navigation",
    lead: "Quatre filets verticaux de part et d'autre de la colonne de contenu, fixés derrière la page, qui s'effacent quand le pied de page arrive.",
    file: "ui/page-rails.tsx",
    height: 420,
  },
  {
    slug: "ticket-footer",
    title: "Pied de page ticket",
    family: "pieds-de-page",
    lead: "Un pied de page bâti comme un ticket sur une grille : sommaire numéroté, sur-titre tapé, globe à faire tourner, souche à composter, odomètre et nom géant en trame.",
    file: "blocks/ticket-footer.tsx",
    height: 900,
  },
  {
    slug: "chamfer-frame",
    title: "Cadre chanfreiné",
    family: "signatures",
    lead: "Deux coins coupés, un liseré qui suit les coupes, des repères en croix et losange sur les deux autres coins. En surface ou en graphite.",
    file: "ui/chamfer-frame.tsx",
    height: 440,
  },
  {
    slug: "chamfer-cta",
    title: "Appel à l'action chanfreiné",
    family: "signatures",
    lead: "Coin bas-droit coupé, remplissage qui balaie depuis la gauche, flèche qui glisse. Avec son lien discret : décalage, losange et soulignement.",
    file: "ui/chamfer-cta.tsx",
    height: 260,
  },
  {
    slug: "focus-frame-button",
    title: "Bouton cadre de mise au point",
    family: "signatures",
    lead: "Huit demi-rails qui se rétractent, quatre crochets qui se referment, un libellé qui roule et une flèche qui entre. Tout en CSS.",
    file: "ui/focus-frame-button.tsx",
    height: 180,
  },
  {
    slug: "slant-morph-button",
    title: "Bouton à couture biaise",
    family: "signatures",
    lead: "Une étiquette et une tuile flèche jointes par une couture en biais, qui bascule de l'autre côté au survol pendant que les couleurs s'échangent.",
    file: "ui/slant-morph-button.tsx",
    height: 180,
  },
  {
    slug: "icon-trail-button",
    title: "Bouton à traînée",
    family: "signatures",
    lead: "Une pastille balaie le bouton avec une traînée de chevrons puis se gare à droite, le libellé glissant en sens inverse.",
    file: "ui/icon-trail-button.tsx",
    height: 180,
  },
  {
    slug: "loader-line-fold",
    title: "Chargement à ligne repliée",
    family: "signatures",
    lead: "Le nom monte lettre par lettre, un filet se remplit avec son compteur, puis la ligne se replie au centre et le panneau s'ouvre comme une fenêtre sur la page.",
    file: "ui/loader-line-fold.tsx",
    height: 560,
  },
  {
    slug: "diamond",
    title: "Losange",
    family: "signatures",
    lead: "Le repère des pièces signature : un carré de 7 px tourné de 45°, plein à la couleur du thème ou en contour.",
    file: "ui/diamond.tsx",
    height: 160,
  },
];

export const BLOCK_COUNT = BLOCKS.length;

export function countByFamily(): Record<BlockFamily, number> {
  const counts = Object.fromEntries(BLOCK_FAMILIES.map((f) => [f, 0])) as Record<BlockFamily, number>;
  for (const b of BLOCKS) counts[b.family] += 1;
  return counts;
}
