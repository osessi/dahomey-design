// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import type { ItemPageNeighbours } from "@/lib/item-pages/families";

vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), usePathname: () => "/isometriques/b" }));
window.matchMedia = ((query: string) => ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined })) as unknown as typeof window.matchMedia;

const { ItemFrame } = await import("./item-frame");

afterEach(cleanup);

const around: ItemPageNeighbours = {
  entry: { slug: "b", href: "/isometriques/b", title: "Bêta", description: "Un dessin.", group: "IA" },
  total: 345,
  prev: { href: "/isometriques/a", title: "Alpha" },
  next: { href: "/isometriques/c", title: "Gamma" },
  siblings: [
    { href: "/isometriques/a", title: "Alpha" },
    { href: "/isometriques/b", title: "Bêta" },
    { href: "/isometriques/c", title: "Gamma" },
  ],
  groupSize: 3,
  related: [
    { href: "/isometriques/c", title: "Gamma" },
    { href: "/isometriques/a", title: "Alpha" },
  ],
};

describe("ItemFrame", () => {
  it("links back to its catalogue, lists its group with the item current, its neighbours and the previous and next items", async () => {
    const { container } = render(
      <ItemFrame catalogue={{ href: "/isometriques", label: "Isométriques" }} around={around} thumb={(href) => <span data-thumb={href} />}>
        <h1>Bêta</h1>
      </ItemFrame>,
    );
    expect(within(screen.getByTestId("item-frame-crumbs")).getByRole("link", { name: "Isométriques" }).getAttribute("href")).toBe("/isometriques");
    expect(screen.getByTestId("item-frame-overview").textContent).toContain("345");
    const current = within(screen.getByTestId("item-frame-siblings")).getByRole("link", { current: "page" });
    expect(current.textContent).toBe("Bêta");
    const related = within(screen.getByTestId("item-related")).getAllByRole("link");
    expect(related.map((a) => a.getAttribute("href"))).toEqual(["/isometriques/c", "/isometriques/a"]);
    expect(container.querySelector('[data-thumb="/isometriques/c"]')).not.toBeNull();
    const pager = within(screen.getByTestId("item-frame-pager")).getAllByRole("link");
    expect(pager.map((a) => [a.getAttribute("rel"), a.getAttribute("href")])).toEqual([
      ["prev", "/isometriques/a"],
      ["next", "/isometriques/c"],
    ]);
    expect(await axe(container)).toHaveProperty("violations", []);
  });
});
