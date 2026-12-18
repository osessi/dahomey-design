import type { IsoCategory } from "@/registry/dahomey/ui/isometric/types";

/** The five themes the sidebar opens the isometric catalogue on (`/isometriques?theme=<id>`). */
export const ISO_THEMES = {
  technologie: { label: "Technologie", categories: ["donnees", "code", "ia", "interface", "communication", "fichiers", "securite"] },
  economie: { label: "Économie", categories: ["finance", "commerce", "graphiques", "bureau"] },
  industrie: { label: "Industrie et transport", categories: ["industrie", "energie", "logistique", "transport"] },
  "vie-quotidienne": { label: "Vie quotidienne", categories: ["maison", "sante", "education", "nature"] },
  afrique: { label: "Afrique", categories: ["afrique"] },
} as const satisfies Record<string, { label: string; categories: readonly IsoCategory[] }>;

export type IsoTheme = keyof typeof ISO_THEMES;

export const isIsoTheme = (value: unknown): value is IsoTheme => typeof value === "string" && Object.hasOwn(ISO_THEMES, value);

/** The theme a category belongs to. */
export const themeOf = (category: IsoCategory): IsoTheme =>
  (Object.keys(ISO_THEMES) as IsoTheme[]).find((t) => (ISO_THEMES[t].categories as readonly IsoCategory[]).includes(category))!;
