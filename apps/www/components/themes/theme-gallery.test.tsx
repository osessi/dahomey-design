// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { primaryContrast, themeCss } from "@/lib/theme/export";
import { PRESET_IDS, PRESETS } from "@/lib/theme/presets";
import { ThemeProvider } from "@/lib/theme/theme-provider";
import { PaletteStudio } from "./palette-studio";
import { ThemeGallery } from "./theme-gallery";

beforeAll(() => {
  // jsdom lacks these; Base UI tabs and the Fa loader use them.
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-preset");
  document.documentElement.removeAttribute("style");
});

const renderGallery = () =>
  render(
    <ThemeProvider>
      <ThemeGallery />
    </ThemeProvider>,
  );

describe("ThemeGallery", { timeout: 30_000 }, () => {
  it("renders one live scene per theme, each scoped to its preset", () => {
    document.documentElement.dataset.preset = "laterite";
    renderGallery();
    const scenes = screen.getAllByTestId("theme-scene");
    expect(scenes).toHaveLength(PRESET_IDS.length);
    expect(scenes.map((s) => s.dataset.preset)).toEqual(PRESET_IDS);
    // Real components inside each scene.
    expect(scenes[0].querySelector('[role="tablist"]')).not.toBeNull();
    expect(scenes[0].querySelector('[data-slot="card"]')).not.toBeNull();
    expect(scenes[0].querySelector('[data-slot="input"]')).not.toBeNull();
    expect(scenes[0].querySelector(".dh-fa-run")).not.toBeNull();
  });

  it("applies a theme to the whole site and marks only it active", () => {
    document.documentElement.dataset.preset = "laterite";
    renderGallery();
    const kente = screen.getByTestId("theme-tile-kente");
    fireEvent.click(within(kente).getByRole("button", { name: /^Kente/ }));
    expect(document.documentElement.dataset.preset).toBe("kente");
    expect(localStorage.getItem("dahomey:preset")).toBe("kente");
    const pressed = (id: string) =>
      within(screen.getByTestId(`theme-tile-${id}`)).getAllByRole("button")[0].getAttribute("aria-pressed");
    expect(pressed("kente")).toBe("true");
    expect(PRESET_IDS.filter((id) => pressed(id) === "true")).toEqual(["kente"]);
    // The visible state (outline, « Actif ») is CSS keyed on <html data-preset>; e2e checks the first paint.
    expect(document.querySelector('style[data-href="dh-theme-gallery"], style[href="dh-theme-gallery"]')?.textContent).toContain(
      'html[data-preset="kente"]:not([style*="--primary"]) [data-tile="kente"]',
    );
  });

  it("switches every scene between light and dark", () => {
    renderGallery();
    const scenes = () => screen.getAllByTestId("theme-scene");
    expect(scenes().every((s) => s.dataset.theme === undefined)).toBe(true);
    fireEvent.click(within(screen.getByRole("group", { name: "Aperçu des thèmes" })).getByRole("button", { name: /Clair/ }));
    expect(scenes().every((s) => s.dataset.theme === "light")).toBe(true);
    // The palette strip and contrast follow the previewed mode.
    const encre = screen.getByTestId("theme-tile-encre");
    expect(within(encre).getByText(PRESETS.encre.light.primary)).toBeTruthy();
    expect(within(encre).getByText(primaryContrast(PRESETS.encre.light.primary).shown)).toBeTruthy();
  });

  it("copies a hex value and the theme's CSS", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderGallery();
    const sahel = screen.getByTestId("theme-tile-sahel");
    fireEvent.click(within(sahel).getByRole("button", { name: new RegExp(`^Copier Primaire.*${PRESETS.sahel.dark.primary}`) }));
    expect(writeText).toHaveBeenLastCalledWith(PRESETS.sahel.dark.primary);

    fireEvent.click(within(sahel).getByRole("button", { name: "Exporter Sahel" }));
    fireEvent.click(within(sahel).getByRole("button", { name: "Copier le CSS de Sahel" }));
    expect(writeText).toHaveBeenLastCalledWith(themeCss({ preset: "sahel" }));
    expect(within(sahel).getByText(/r\/theme\?preset=sahel/)).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderGallery();
    fireEvent.click(within(screen.getByTestId("theme-tile-kente")).getByRole("button", { name: "Exporter Kente" }));
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe("PaletteStudio", { timeout: 30_000 }, () => {
  it("previews the custom palette in a large scene and copies its CSS and prompt", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const { container } = render(
      <ThemeProvider>
        <PaletteStudio />
      </ThemeProvider>,
    );
    fireEvent.change(screen.getByLabelText("Couleur primaire"), { target: { value: "#123456" } });
    // Following the site, the scene inherits the palette set on <html>.
    const scene = screen.getByTestId("theme-scene");
    expect(scene.dataset.preset).toBeUndefined();
    expect(document.documentElement.style.getPropertyValue("--primary")).toBe("#123456");
    // Forced to a mode, it carries the palette itself.
    fireEvent.click(within(screen.getByRole("group", { name: "Aperçu de la palette" })).getByRole("button", { name: /Clair/ }));
    expect(screen.getByTestId("theme-scene").style.getPropertyValue("--primary")).toBe("#123456");
    expect(screen.getByTestId("theme-scene").style.getPropertyValue("--primary-foreground")).toBe("#ffffff");

    fireEvent.click(screen.getByRole("button", { name: "Copier le CSS de ta palette" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("--primary: #123456;"));
    fireEvent.click(screen.getByRole("button", { name: "Copier le prompt IA" }));
    expect(writeText).toHaveBeenLastCalledWith(expect.stringContaining("primary=%23123456"));
    expect((await axe(container)).violations).toEqual([]);
  });
});
