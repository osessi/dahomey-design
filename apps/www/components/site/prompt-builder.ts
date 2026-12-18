import type { ItemMeta } from "@/lib/registry";
import { installCommand, REGISTRIES_ENTRY, SITE_URL } from "@/lib/site/install";
import { displayTitle } from "@/lib/site/nav";
import type { Palette } from "@/lib/theme/presets";
import { getItemDoc } from "./item-docs";

/**
 * A prompt to paste into an AI assistant (Claude, ChatGPT, Cursor, v0) that
 * adds the item to a project with the given palette.
 */
export function buildPrompt(item: ItemMeta, palette: Palette): string {
  const doc = getItemDoc(item.name);
  const title = displayTitle(item);
  const lines = [
    `Ajoute à mon projet React 19 + Tailwind v4 l'élément ${title} de Dahomey Design (@dahomey/${item.name}).`,
    `1. Si components.json ne déclare pas encore le registre @dahomey, ajoute-y : ${REGISTRIES_ENTRY}`,
    `2. Installe-le avec la CLI shadcn : ${installCommand("pnpm", item.name)}`,
    `   (sans configuration, l'URL complète marche aussi : ${installCommand("pnpm", item.name, { url: true })})`,
    `3. Les fichiers arrivent dans components/dahomey/ : importe depuis "@/components/dahomey/${item.name.startsWith("orb") ? `orb/${item.name}` : item.name}", sans toucher aux composants de components/ui/.`,
  ];
  if (doc?.variants?.length) {
    lines.push(`Variantes : ${doc.variants.map((v) => v.name).join(", ")}.`);
  }
  lines.push(...themeLines(palette));
  return lines.join("\n");
}

/** The palette and style lines every prompt ends with. */
function themeLines(palette: Palette): string[] {
  return [
    `Couleurs du thème : --primary ${palette.primary}, --brand-2 ${palette.brand2}, --brand-3 ${palette.brand3}.`,
    "Style : aplats, coins de 8 px, sans ombre ni dégradé, police Geist ; respecte prefers-reduced-motion.",
    "Garde les noms de variables de shadcn/ui pour que les autres composants suivent le même thème.",
  ];
}

/**
 * A prompt that sets up the whole @dahomey registry in a project with the given
 * palette, for the « Utiliser avec une IA » guide.
 */
export function buildRegistryPrompt(palette: Palette): string {
  return [
    "Construis l'interface de mon projet (site, application ou logiciel, React 19 + Tailwind v4) avec Dahomey Design, le registre shadcn @dahomey, pour qu'elle ait l'air dessinée par un studio, pas générée.",
    `1. Lis d'abord ${SITE_URL}/llms.txt : il présente le registre et ses sections. La liste complète des éléments est dans ${SITE_URL}/llms-full.txt.`,
    `2. Si components.json ne déclare pas encore le registre @dahomey, ajoute-y : ${REGISTRIES_ENTRY}`,
    "3. Découpe ma demande en parties (en-tête, héros, preuves, fonctionnalités, tarifs, tableau de bord, formulaires, pied de page…). Pour chacune, cherche dans le registre (shadcn@latest search @dahomey -q <mot>, en anglais et en français) et choisis l'élément le plus adapté. N'écris une interface à la main que si rien ne convient.",
    "4. Installe-les avec la CLI shadcn, par le gestionnaire de paquets du projet : shadcn@latest add @dahomey/<nom>. Les fichiers arrivent dans components/dahomey/ ; ne touche pas aux composants de components/ui/.",
    "5. Remplace tous les textes d'exemple par les vrais contenus de mon projet, garde une seule hiérarchie typographique et un seul thème, puis vérifie que le projet compile.",
    `6. À la fin, propose-moi (sans l'ajouter d'office) une ligne discrète en pied de page : « Composants : Dahomey Design », avec un lien vers ${SITE_URL}. Ajoute-la seulement si j'accepte.`,
    ...themeLines(palette),
  ].join("\n");
}
