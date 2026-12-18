import type { IlluLibraryId } from "./types";

/** The drawing styles the sidebar opens the illustration catalogue on (`/illustrations?style=<id>`). */
export const ILLU_STYLES = {
  personnages: { label: "Personnages dessinés", libs: ["open-peeps", "humaaans"] },
  griffonnages: { label: "Griffonnages", libs: ["open-doodles"] },
  "a-plat": { label: "Illustrations à plat", libs: ["ira-design"] },
} as const satisfies Record<string, { label: string; libs: readonly IlluLibraryId[] }>;

export type IlluStyle = keyof typeof ILLU_STYLES;

export const isIlluStyle = (value: unknown): value is IlluStyle => typeof value === "string" && Object.hasOwn(ILLU_STYLES, value);
