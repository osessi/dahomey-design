// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import type { LogoEntry, LogoIndex } from "@/lib/logos/types";

const logo = (slug: string, title: string): LogoEntry => ({
  slug,
  title,
  cats: [0],
  url: null,
  guidelines: null,
  source: 0,
  icon: 1,
  wordmark: 0,
  files: [`${slug}.svg`],
  license: null,
});
const INDEX: LogoIndex = {
  v: "test",
  total: 4,
  sources: [{ id: "svgl", name: "SVGL", url: "https://svgl.app", repo: "https://github.com/pheralb/svgl", commit: "0", license: "MIT", copyright: "" , count: 4 }],
  categories: [{ id: "dev", en: "Dev", fr: "Développement", count: 4 }],
  logos: [logo("acme", "Acme"), logo("beta", "Beta"), logo("gamma", "Gamma"), logo("delta", "Delta")],
};

vi.mock("@/lib/logos/data", () => ({ loadLogoIndex: () => Promise.resolve(INDEX), fetchLogoSvg: () => Promise.resolve("<svg/>") }));
vi.mock("@/lib/theme/theme-provider", () => ({ useTheme: () => ({ mode: "dark", preset: "laterite", custom: null, setMode: () => undefined }) }));

const { LogoCatalogue } = await import("./logo-catalogue");

beforeEach(() => {
  window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

async function open(search: string) {
  window.history.replaceState(null, "", `/logos${search}`);
  render(<LogoCatalogue version="test" total={4} categories={INDEX.categories} />);
  return screen.findByTestId("logo-panel");
}

describe("logo side panel and its shareable address", () => {
  it("opens from ?logo=, keeps it in the address, and Escape closes it and clears it", async () => {
    const panel = await open("?logo=beta");
    expect(panel.getAttribute("role")).toBe("dialog");
    expect(within(panel).getByRole("heading", { level: 2 }).textContent).toBe("Beta");
    expect(window.location.search).toBe("?logo=beta");
    fireEvent.keyDown(panel, { key: "Escape" });
    expect(screen.queryByTestId("logo-panel")).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("opens from the short ?i= too, and writes the page's own parameter back", async () => {
    await open("?i=gamma");
    expect(within(screen.getByTestId("logo-panel")).getByRole("heading", { level: 2 }).textContent).toBe("Gamma");
    expect(window.location.search).toBe("?logo=gamma");
  });

  it("closes from its button", async () => {
    const panel = await open("?logo=acme");
    fireEvent.click(within(panel).getByRole("button", { name: "Fermer le panneau" }));
    expect(screen.queryByTestId("logo-panel")).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("keeps Tab inside the panel, both ways", async () => {
    const panel = await open("?logo=acme");
    const close = within(panel).getByRole("button", { name: "Fermer le panneau" });
    const buttons = within(panel).getAllByRole("button");
    const last = buttons[buttons.length - 1];
    act(() => last.focus());
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it("lists its neighbours, and one opens in the same panel and in the address", async () => {
    const panel = await open("?logo=acme");
    const related = within(panel).getByTestId("logo-related");
    expect(within(related).getAllByRole("button").map((b) => b.getAttribute("data-key"))).toEqual(["beta", "delta", "gamma"]);
    fireEvent.click(within(related).getByRole("button", { name: "Beta" }));
    expect(within(screen.getByTestId("logo-panel")).getByRole("heading", { level: 2 }).textContent).toBe("Beta");
    expect(window.location.search).toBe("?logo=beta");
  });

  it("has no accessibility violation", async () => {
    const panel = await open("?logo=acme");
    expect(await axe(panel)).toHaveProperty("violations", []);
  });
});
