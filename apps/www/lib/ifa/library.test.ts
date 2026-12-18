import { describe, expect, it, vi } from "vitest";
import isoRegistry from "@/registry-isometric.json";
import { FIGURES } from "@/lib/isometric/catalogue";
import { getItems } from "@/lib/registry";
import type { IconSource } from "./icon-source";
import { loadIconSource } from "./icon-source";
import { MAX_ICONS, MAX_SUGGESTIONS, PACKS, consult, figureHref, libraryResponder, type Library } from "./library";

const library: Library = { items: getItems(), figures: FIGURES };
const keys = async (query: string, lib = library) => (await consult(query, lib)).results.map((r) => r.key);

describe("consult", () => {
  it("still finds components first for component requests", async () => {
    expect((await keys("bouton"))[0]).toBe("item:button");
    expect((await keys("un chargement élégant"))[0]).toBe("item:fa-loader");
    expect((await keys("une orbe qui écoute"))[0]).toBe("item:orb-listening");
  });

  it("searches the isometric figures, in French, accents ignored", async () => {
    expect((await keys("serveur"))[0]).toBe("iso:server-rack");
    expect((await keys("pirogue"))[0]).toBe("iso:pirogue");
    expect(await keys("colis")).toContain("iso:parcel");
    expect(await keys("donnees")).toContain("iso:database");
  });

  it("gives each figure its registry item, its page and its category", async () => {
    const [first] = (await consult("pirogue", library)).results;
    expect(first).toMatchObject({
      kind: "isometric",
      name: "iso-pirogue",
      slug: "pirogue",
      href: figureHref("pirogue"),
      category: "Isométrique · Afrique de l'Ouest",
    });
  });

  it("searches exactly the figures of registry-isometric.json", () => {
    const published = isoRegistry.items.filter((i) => i.name !== "isometric").map((i) => i.name);
    expect(FIGURES.map((f) => `iso-${f.slug}`).sort()).toEqual(published.sort());
  });

  it("flags Pro elements", async () => {
    const figure = { ...FIGURES[0]!, slug: "pro-rack", title: "Baie privée", pro: true };
    const res = await consult("baie privee", { items: [], figures: [figure] });
    expect(res.results[0]).toMatchObject({ key: "iso:pro-rack", pro: true });
  });

  it("shows French display names for components", async () => {
    const res = await consult("orbe", library);
    expect(res.results[0]).toMatchObject({ kind: "component", title: "Orbe Ifa", category: "Effets", href: "/docs/components/orb" });
  });

  it(`returns at most ${MAX_SUGGESTIONS} suggestions`, async () => {
    expect((await consult("illustration", library)).results).toHaveLength(MAX_SUGGESTIONS);
  });

  it("says so when nothing matches", async () => {
    const res = await consult("xylophone quantique", library);
    expect(res.results).toEqual([]);
    expect(res.text).toContain("Rien dans la bibliothèque ne correspond à « xylophone quantique »");
  });

  it("asks for a request when the query is empty", async () => {
    expect((await consult("  ", library)).results).toEqual([]);
  });
});

describe("packages", () => {
  it("proposes a landing-page package, components and a figure", async () => {
    const res = await consult("une landing page", library);
    expect(res.pack?.title).toBe("Ensemble pour une page d'accueil");
    expect(res.results.map((r) => r.key)).toEqual([
      "item:button",
      "item:badge",
      "item:card",
      "item:avatar",
      "item:accordion",
      "iso:browser-window",
    ]);
    expect(res.text).toContain("6 éléments");
  });

  it.each([
    ["un formulaire de contact", "Ensemble pour un formulaire"],
    ["un tableau de bord", "Ensemble pour un tableau de bord"],
    ["un assistant IA", "Ensemble pour un assistant"],
    ["page d'accueil", "Ensemble pour une page d'accueil"],
  ])("« %s » → %s", async (query, title) => {
    expect((await consult(query, library)).pack?.title).toBe(title);
  });

  it("keeps a precise request precise: « un bouton pour mon formulaire » is a button", async () => {
    const res = await consult("un bouton pour mon formulaire", library);
    expect(res.pack).toBeUndefined();
    expect(res.results[0]!.key).toBe("item:button");
  });

  it("only lists what exists", async () => {
    for (const pack of PACKS) {
      for (const name of pack.items) expect(library.items.some((i) => i.name === name), name).toBe(true);
      for (const slug of pack.figures) expect(library.figures.some((f) => f.slug === slug), slug).toBe(true);
    }
    const res = await consult("landing", { items: library.items.filter((i) => i.name !== "card"), figures: [] });
    expect(res.results.map((r) => r.key)).not.toContain("item:card");
    expect(res.results.every((r) => r.kind === "component")).toBe(true);
  });
});

describe("icons", () => {
  const icons: IconSource = {
    search: vi.fn(async (query: string) =>
      query.includes("fleche")
        ? Array.from({ length: 5 }, (_, i) => ({
            id: `lucide-arrow-${i}`,
            title: `Arrow ${i}`,
            category: "Lucide",
            item: `icon-lucide-arrow-${i}`,
            href: `/icons?icone=lucide-arrow-${i}`,
            svg: `<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>`,
          }))
        : [],
    ),
  };

  it("adds the icon source's hits after the rest, capped", async () => {
    const res = await consult("fleche", { ...library, icons });
    const found = res.results.filter((r) => r.kind === "icon");
    expect(found).toHaveLength(MAX_ICONS);
    expect(found[0]).toMatchObject({ name: "icon-lucide-arrow-0", href: "/icons?icone=lucide-arrow-0", category: "Icône · Lucide", pro: false });
  });

  it("leaves the answer standing when the icon source fails", async () => {
    const broken: IconSource = { search: () => Promise.reject(new Error("offline")) };
    expect((await keys("bouton", { ...library, icons: broken }))[0]).toBe("item:button");
  });

  it("has no icon source in this build", async () => {
    await expect(loadIconSource()).resolves.toBeNull();
  });
});

describe("libraryResponder", () => {
  it("is the swappable interface around consult()", async () => {
    expect(await libraryResponder.answer("bouton", library)).toEqual(await consult("bouton", library));
  });
});
