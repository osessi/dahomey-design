import { describe, expect, it } from "vitest";
import type { ItemMeta } from "@/lib/registry";
import { countByCategory, getItems } from "@/lib/registry";
import { buildNav, crumbsFor, displayTitle, itemHref, type DocLink } from "./nav";

const item = (name: string, category: ItemMeta["category"], extra: Partial<ItemMeta> = {}): ItemMeta => ({
  name,
  title: name,
  description: `${name} description`,
  category,
  pro: false,
  isNew: false,
  updatedAt: "2026-12-02",
  tags: [],
  ...extra,
});

describe("buildNav", () => {
  it("counts every item of the real registry in its group", () => {
    const counts = countByCategory();
    for (const group of buildNav(getItems())) {
      expect(group.count).toBe(counts[group.category]);
      expect(group.rows.reduce((n, row) => n + row.count, 0)).toBe(counts[group.category]);
    }
  });

  it("hides empty categories and keeps the category order", () => {
    const groups = buildNav([item("orb", "effets"), item("button", "formulaires")]);
    expect(groups.map((g) => g.category)).toEqual(["formulaires", "effets"]);
    expect(groups.map((g) => g.label)).toEqual(["Formulaires", "Effets"]);
  });

  it("folds variants named `<parent>-<variant>` into their parent row", () => {
    const groups = buildNav([
      item("orb", "effets", { isNew: true }),
      item("orb-sleeping", "effets"),
      item("orb-listening", "effets"),
      item("fa-loader", "affichage"),
    ]);
    const effets = groups.find((g) => g.category === "effets")!;
    expect(effets.count).toBe(3);
    expect(effets.rows).toHaveLength(1);
    expect(effets.rows[0]).toMatchObject({ name: "orb", count: 3, isNew: true });
    expect(effets.rows[0].hrefs).toEqual(["/docs/components/orb", "/docs/components/orb-sleeping", "/docs/components/orb-listening"]);
  });

  it("does not fold across categories", () => {
    const groups = buildNav([item("card", "affichage"), item("card-stack", "blocs")]);
    expect(groups.map((g) => g.rows.length)).toEqual([1, 1]);
  });

  it("marks pro rows", () => {
    const [group] = buildNav([item("hero", "blocs", { pro: true })]);
    expect(group.rows[0].pro).toBe(true);
  });
});

describe("displayTitle", () => {
  it("shows Avatar Dù with its accent and keeps other titles", () => {
    expect(displayTitle(item("avatar-du", "affichage", { title: "Avatar Du" }))).toBe("Avatar Dù");
    expect(displayTitle(item("button", "formulaires", { title: "Button" }))).toBe("Button");
  });
});

describe("crumbsFor", () => {
  const docs: DocLink[] = [
    { title: "Introduction", href: "/docs", icon: "home" },
    { title: "Installation", href: "/docs/installation", icon: "book" },
  ];
  const items = [item("fa-loader", "affichage", { title: "Fa loader" })];

  it("names a guide page", () => {
    expect(crumbsFor("/docs/installation", docs, items)).toEqual(["Documentation", "Démarrer", "Installation"]);
    expect(crumbsFor("/docs/", docs, items)).toEqual(["Documentation", "Démarrer", "Introduction"]);
  });

  it("names a component page by category", () => {
    expect(crumbsFor(itemHref("fa-loader"), docs, items)).toEqual(["Composants", "Affichage", "Fa Loader"]);
  });

  it("names the catalogue pages by their sidebar group", () => {
    expect(crumbsFor("/icons", docs, items)).toEqual(["Icônes et logos", "Icônes"]);
    expect(crumbsFor("/signes-du-fa", docs, items)).toEqual(["Icônes et logos", "Signes du Fa"]);
    expect(crumbsFor("/isometriques/", docs, items)).toEqual(["Illustrations", "Isométriques"]);
    expect(crumbsFor("/bots", docs, items)).toEqual(["Avatars", "Bots 2D et 3D"]);
    expect(crumbsFor("/mascottes", docs, items)).toEqual(["Avatars", "Mascottes"]);
    expect(crumbsFor("/diagrammes", docs, items)).toEqual(["Illustrations", "Diagrammes"]);
    expect(crumbsFor("/diagrammes/tool-calling", docs, items)).toEqual(["Diagrammes", "IA et agents", "Appel d'outils"]);
  });

  it("falls back to the section for unknown pages", () => {
    expect(crumbsFor("/docs/nope", docs, items)).toEqual(["Documentation"]);
  });
});

describe("foldVariants", () => {
  it("folds the orb states into the orb, one entry per component", async () => {
    const { getItems } = await import("@/lib/registry");
    const { foldVariants } = await import("./nav");
    const rows = foldVariants(getItems());
    const orb = rows.find((r) => r.item.name === "orb");
    expect(orb?.variants.map((v) => v.name)).toHaveLength(7);
    expect(rows.some((r) => r.item.name.startsWith("orb-"))).toBe(false);
    expect(rows.find((r) => r.item.name === "avatar-du")?.variants).toEqual([]);
  });
});

describe("docs icons", () => {
  it("gives every guide its own icon", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { isIconName } = await import("@/components/site/icons");
    const dir = join(__dirname, "../../content/docs");
    const icons = readdirSync(dir)
      .filter((f) => f.endsWith(".mdx"))
      .map((f) => readFileSync(join(dir, f), "utf8").match(/^icon:\s*(\S+)/m)?.[1] ?? "book");
    for (const icon of icons) expect(isIconName(icon), icon).toBe(true);
    expect(new Set(icons).size).toBe(icons.length);
  });
});
