import { describe, expect, it } from "vitest";
import { searchCatalog } from "./search";

const item = (title: string, lead: string) => ({ title, lead, href: `/${title}`, collection: "Test" });
const CATALOG = [
  item("Page d'état", "Une page qui vérifie les services."),
  item("Pied de page", "Le bas de page du site."),
  item("Estimateur de tarif", "Le prix d'une équipe, au mois."),
  item("Rails de page", "Des filets le long de la page."),
];

describe("demo search", () => {
  it("ranks the rare word over the common one, accents and plurals aside", () => {
    expect(searchCatalog(CATALOG, "Une page de tarifs")[0]?.title).toBe("Estimateur de tarif");
    expect(searchCatalog(CATALOG, "ÉTAT des services")[0]?.title).toBe("Page d'état");
  });

  it("finds nothing for stop words only or unknown words", () => {
    expect(searchCatalog(CATALOG, "une des les")).toEqual([]);
    expect(searchCatalog(CATALOG, "zèbre")).toEqual([]);
  });
});
