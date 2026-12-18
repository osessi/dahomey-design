import type { Locale } from "./locales";
import fr from "@/messages/fr.json";

export type Messages = typeof fr;

type Tree = { [key: string]: string | Tree };

/** Missing keys fall back to French, the source text. */
export function withFallback(base: Tree, overrides: Tree): Tree {
  const out: Tree = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    const current = out[key];
    out[key] = typeof value === "object" && typeof current === "object" ? withFallback(current, value) : value;
  }
  return out;
}

const loaders: Record<Exclude<Locale, "fr">, () => Promise<{ default: unknown }>> = {
  en: () => import("@/messages/en.json"),
  es: () => import("@/messages/es.json"),
  pt: () => import("@/messages/pt.json"),
  de: () => import("@/messages/de.json"),
  it: () => import("@/messages/it.json"),
  ar: () => import("@/messages/ar.json"),
  zh: () => import("@/messages/zh.json"),
  ja: () => import("@/messages/ja.json"),
  hi: () => import("@/messages/hi.json"),
  sw: () => import("@/messages/sw.json"),
  yo: () => import("@/messages/yo.json"),
  ha: () => import("@/messages/ha.json"),
  fon: () => import("@/messages/fon.json"),
};

export async function loadMessages(locale: Locale): Promise<Messages> {
  if (locale === "fr") return fr;
  const own = (await loaders[locale]()).default as Tree;
  return withFallback(fr as unknown as Tree, own) as unknown as Messages;
}
