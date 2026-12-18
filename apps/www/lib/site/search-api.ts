import { createSearchAPI } from "fumadocs-core/search/server";
import { getItems } from "@/lib/registry";
import { itemPageIndexes, itemIndexes } from "@/lib/site/search-index";
import { source } from "@/lib/source";

/** ⌘K search over the guide pages and every registry item. */
export const searchAPI = createSearchAPI("advanced", {
  indexes: () => [
    ...source.getPages().map((page) => ({
      id: page.url,
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      breadcrumbs: ["Documentation"],
      structuredData: page.data.structuredData,
    })),
    ...itemIndexes(getItems()),
    ...itemPageIndexes(),
    {
      id: "/icons",
      title: "Icônes",
      description: "La bibliothèque d'icônes : recherche, styles, copie en SVG ou React.",
      url: "/icons",
      breadcrumbs: ["Ressources"],
      structuredData: {
        headings: [],
        contents: [{ heading: undefined, content: "icônes icons pictogrammes svg lucide tabler phosphor keyline" }],
      },
    },
    {
      id: "/logos",
      title: "Logos",
      description: "Les logos de marques dans leurs couleurs officielles : SVG, React ou ligne de commande.",
      url: "/logos",
      breadcrumbs: ["Ressources"],
      structuredData: { headings: [], contents: [{ heading: undefined, content: "logos marques brands svgl wordmark logotype" }] },
    },
    {
      id: "/drapeaux",
      title: "Drapeaux",
      description: "Les drapeaux des pays, territoires, régions et organisations, en plusieurs formes.",
      url: "/drapeaux",
      breadcrumbs: ["Ressources"],
      structuredData: { headings: [], contents: [{ heading: undefined, content: "drapeaux flags pays countries iso organisations" }] },
    },
  ],
});
