// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { CatalogLayout, CollectionPanel } from "./catalog-layout";

let wide = true;
const listeners = new Set<() => void>();
window.matchMedia = ((query: string) => ({
  get matches() {
    return wide;
  },
  media: query,
  addEventListener: (_: string, fn: () => void) => listeners.add(fn),
  removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
})) as unknown as typeof window.matchMedia;

function setWide(next: boolean) {
  wide = next;
  act(() => listeners.forEach((fn) => fn()));
}

afterEach(() => {
  cleanup();
  wide = true;
});

function Page() {
  return (
    <CatalogLayout
      panel={
        <CollectionPanel title="Catégories" summary="Toutes" footer={<a href="#composant">Le composant</a>}>
          <ul aria-label="Catégories">
            <li>
              <button type="button">Afrique</button>
            </li>
          </ul>
        </CollectionPanel>
      }
    >
      <h1>Isométriques</h1>
    </CatalogLayout>
  );
}

describe("CatalogLayout", () => {
  it("shows the collection panel beside the content when wide, and folds it", async () => {
    const { container } = render(<Page />);
    const panel = screen.getByRole("complementary", { name: "Catégories" });
    expect(panel).toBeTruthy();
    expect(screen.getByRole("main").textContent).toContain("Isométriques");
    expect(await axe(container)).toHaveProperty("violations", []);

    fireEvent.click(screen.getByRole("button", { name: "Replier le panneau Catégories" }));
    expect(screen.queryByRole("complementary")).toBeNull();
    const bar = screen.getByRole("button", { name: /Catégories.*déplier le panneau/ });
    expect(bar.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(bar);
    expect(screen.getByRole("complementary", { name: "Catégories" })).toBeTruthy();
  });

  it("below 1280px the panel is a bar that opens a sheet, closed by a pick", async () => {
    render(<Page />);
    setWide(false);
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("button", { name: "Afrique" })).toBeNull();

    const bar = screen.getByRole("button", { name: /Catégories.*ouvrir/ });
    expect(bar.textContent).toContain("Toutes");
    fireEvent.click(bar);
    const sheet = await screen.findByRole("dialog", { name: "Catégories" });
    expect(sheet.textContent).toContain("Le composant");
    expect(bar.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Afrique" }));
    expect(bar.getAttribute("aria-expanded")).toBe("false");
  });
});
