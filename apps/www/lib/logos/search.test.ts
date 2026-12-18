import { describe, expect, it } from "vitest";
import { createLogoSearch } from "./search";
import type { LogoEntry, LogoIndex } from "./types";

const logo = (title: string, cats: number[], extra: Partial<LogoEntry> = {}): LogoEntry => ({
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  title,
  cats,
  url: null,
  guidelines: null,
  source: 0,
  icon: 1,
  wordmark: 0,
  files: [],
  license: null,
  ...extra,
});

const index: Pick<LogoIndex, "logos" | "categories"> = {
  categories: [
    { id: "database", en: "Database", fr: "Bases de données", count: 2 },
    { id: "ai", en: "AI", fr: "IA", count: 1 },
    { id: "africa", en: "African brands", fr: "Marques africaines", count: 1 },
  ],
  logos: [
    logo("PostgreSQL", [0]),
    logo("Supabase", [0]),
    logo("Next.js", []),
    logo("Mistral AI", [1]),
    logo("Airtel", [2], { aliases: ["Airtel Money"] }),
    logo("Café Deluxe", []),
  ],
};
const search = createLogoSearch(index);
const titles = (q: string) => (search(q) ?? []).map((i) => index.logos[i].title);

describe("logo search", () => {
  it("an empty query matches everything", () => {
    expect(search("  ")).toBeNull();
  });

  it("finds a brand by its name first", () => {
    expect(titles("postgres")[0]).toBe("PostgreSQL");
    expect(titles("nextjs")[0]).toBe("Next.js");
    expect(titles("next js")[0]).toBe("Next.js");
  });

  it("finds by category, in French or English, without accents", () => {
    expect(titles("base de donnees").sort()).toEqual(["PostgreSQL", "Supabase"]);
    expect(titles("Bases de données").sort()).toEqual(["PostgreSQL", "Supabase"]);
    expect(titles("database").sort()).toEqual(["PostgreSQL", "Supabase"]);
    expect(titles("africaine")).toEqual(["Airtel"]);
  });

  it("other names and accents", () => {
    expect(titles("money")).toEqual(["Airtel"]);
    expect(titles("cafe")).toEqual(["Café Deluxe"]);
  });

  it("every word must match", () => {
    expect(titles("mistral postgres")).toEqual([]);
    expect(titles("zzz")).toEqual([]);
  });
});
