// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { getItem } from "@/lib/registry";
import { FIGURES } from "@/lib/isometric/catalogue";
import { installAllCommand, installCommand } from "@/lib/ifa/answer";
import { figureSuggestion, itemSuggestion, type IfaAnswer, type Suggestion } from "@/lib/ifa/library";
import { ThemeProvider } from "@/lib/theme/theme-provider";

vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

// The real demos load through next/dynamic; here a stand-in per item says which one mounted.
vi.mock("../demos", () => ({
  DEMOS: new Proxy({}, { get: (_, name) => () => <button type="button">demo {String(name)}</button> }),
}));

const { IfaResults } = await import("./results");

const button = itemSuggestion(getItem("button")!);
const orb = itemSuggestion(getItem("orb-listening")!);
const figure = { ...figureSuggestion(FIGURES.find((f) => f.slug === "pirogue")!), pro: true };
const icon: Suggestion = {
  kind: "icon",
  key: "icon:lucide-arrow-right",
  name: "icon-lucide-arrow-right",
  title: "Arrow right",
  category: "Icône · Lucide",
  pro: false,
  href: "/icons?icone=lucide-arrow-right",
  description: "Arrow right",
  svg: '<svg viewBox="0 0 24 24" data-test-icon><path d="M5 12h14"/></svg>',
};

const answer: IfaAnswer = {
  text: "Pour « landing », Ifa te propose un ensemble pour une page d'accueil : 4 éléments de la bibliothèque.",
  results: [button, orb, figure, icon],
  pack: { title: "Ensemble pour une page d'accueil" },
};

function renderResults(a: IfaAnswer = answer) {
  return render(
    <ThemeProvider>
      <IfaResults answer={a} />
    </ThemeProvider>,
  );
}

const cards = () => within(screen.getByRole("list", { name: "Éléments trouvés" })).getAllByRole("listitem");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }));
});

describe("IfaResults", () => {
  it("shows a card per element: name, category, Pro badge", () => {
    renderResults();
    const [b, o, f, i] = cards();
    expect(within(b!).getByRole("heading", { name: "Button" })).toBeTruthy();
    expect(b!.textContent).toContain("Formulaires");
    expect(within(o!).getByRole("heading", { name: "Orbe Ifa, à l'écoute" })).toBeTruthy();
    expect(f!.textContent).toContain("Isométrique · Afrique de l'Ouest");
    expect(within(f!).getByText("Pro")).toBeTruthy();
    expect(within(b!).queryByText("Pro")).toBeNull();
    expect(i!.textContent).toContain("Icône · Lucide");
  });

  it("opens each element's page in a new tab", () => {
    renderResults();
    const [b, , f, i] = cards();
    const open = within(b!).getByRole("link", { name: "Ouvrir Button dans un nouvel onglet" });
    expect(open.getAttribute("href")).toBe("/docs/components/button");
    expect(open.getAttribute("target")).toBe("_blank");
    expect(within(f!).getByRole("link", { name: /Ouvrir/ }).getAttribute("href")).toBe("/isometriques/pirogue");
    expect(within(i!).getByRole("link", { name: /Ouvrir/ }).getAttribute("href")).toBe("/icons?icone=lucide-arrow-right");
  });

  it("renders live previews: the demo, the still orb with « Animer », the figure, the icon's SVG", async () => {
    renderResults();
    const [b, o, f, i] = cards();
    expect(b!.querySelector("[data-testid=ifa-preview] [inert]")?.textContent).toBe("demo button");
    expect(o!.querySelector("[data-orb-still]")).not.toBeNull();
    expect(within(o!).getByRole("button", { name: "Animer l'aperçu : Orbe Ifa, à l'écoute" })).toBeTruthy();
    expect(i!.querySelector("[data-test-icon]")).not.toBeNull();
    await waitFor(() => expect(f!.querySelector("[data-testid=ifa-preview] svg")).not.toBeNull(), { timeout: 5000 });
  });

  it("does not offer to animate the orb under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }));
    renderResults();
    expect(screen.queryByRole("button", { name: /Animer/ })).toBeNull();
  });

  it("copies one element's command, then all of them in one command", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderResults();
    const [b] = cards();
    await act(async () => {
      fireEvent.click(within(b!).getByRole("button", { name: "Copier la commande d'installation de Button" }));
    });
    expect(writeText).toHaveBeenLastCalledWith(installCommand("button"));
    expect(within(b!).getByRole("button", { name: /Commande copiée/ }).textContent).toContain("Copié");

    const pack = screen.getByTestId("ifa-pack");
    expect(pack.textContent).toContain("Ensemble pour une page d'accueil");
    await act(async () => {
      fireEvent.click(within(pack).getByRole("button", { name: /Tout copier/ }));
    });
    expect(writeText).toHaveBeenLastCalledWith(installAllCommand(["button", "orb-listening", "iso-pirogue", "icon-lucide-arrow-right"]));
  });

  it("has no « Tout copier » for a single element", () => {
    renderResults({ text: "1 élément", results: [button] });
    expect(screen.queryByTestId("ifa-pack")).toBeNull();
  });

  it("has no axe violations", async () => {
    const { container } = renderResults();
    expect((await axe(container)).violations).toEqual([]);
  });
});
