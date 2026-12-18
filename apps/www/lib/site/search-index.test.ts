import { initAdvancedSearch } from "fumadocs-core/search/server";
import { describe, expect, it } from "vitest";
import { getItems } from "@/lib/registry";
import { buildNav } from "./nav";
import { itemIndexes } from "./search-index";

describe("itemIndexes", () => {
  it("indexes every registry item under its component page, variants folded into their parent", () => {
    const indexes = itemIndexes(getItems());
    const variants = getItems().filter((i) => i.name.startsWith("orb-"));
    expect(variants.length).toBe(7);
    // One record per sidebar row.
    expect(indexes).toHaveLength(buildNav(getItems()).reduce((n, g) => n + g.rows.length, 0));
    expect(indexes.some((i) => i.id.startsWith("item:orb-"))).toBe(false);
    const loader = indexes.find((i) => i.id === "item:fa-loader")!;
    expect(loader).toMatchObject({ title: "Fa Loader", url: "/docs/components/fa-loader", breadcrumbs: ["Composants", "Affichage"] });
  });

  it("finds the Orbe Ifa entry from a variant's name", async () => {
    const search = initAdvancedSearch({ indexes: itemIndexes(getItems()) });
    const hits = (await search.search("orb-sleeping")).filter((r) => r.type === "page");
    expect(hits[0]).toMatchObject({ url: "/docs/components/orb", content: "Orbe Ifa" });
    expect(hits.some((r) => r.url === "/docs/components/orb-sleeping")).toBe(false);
  });

  it("finds a component by name, title or tag", async () => {
    const search = initAdvancedSearch({ indexes: itemIndexes(getItems()) });
    const byName = await search.search("button");
    expect(byName[0]).toMatchObject({ url: "/docs/components/button", type: "page", content: "Button" });
    const byTag = await search.search("spinner");
    expect(byTag.some((r) => r.url === "/docs/components/fa-loader")).toBe(true);
  });
});
