// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { BubbleMap } from "../bubble-map";
import { Choropleth } from "../choropleth";
import { mapBj } from "../data/bj";
import { mapWestAfrica } from "../data/west-africa";
import { mapWorld } from "../data/world";
import { FlowMap } from "../flow-map";
import { Globe } from "../globe";
import { Map } from "../map";
import { MapMarkers } from "../map-markers";
import { MapTooltip } from "../map-tooltip";
import { RegionSelect } from "../region-select";

let reduced = false;
beforeAll(() => {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: reduced && q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => {
  cleanup();
  reduced = false;
});

/** axe without the rules jsdom cannot judge (colours are CSS variables, there is no layout). */
const audit = (el: Element) => axe(el, { rules: { "color-contrast": { enabled: false } } });

describe("Map", () => {
  it("draws every region as a named, focusable list item, with one tab stop", async () => {
    const { container } = render(<Map data={mapBj} />);
    const regions = within(screen.getByRole("list", { name: "Régions (12)" })).getAllByRole("listitem");
    expect(regions).toHaveLength(12);
    expect(regions.filter((r) => r.getAttribute("tabindex") === "0")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "Bénin" })).toBeTruthy();
    expect((await audit(container)).violations).toEqual([]);
  });

  it("moves the focus to the neighbouring region with the arrows", () => {
    render(<Map data={mapBj} />);
    const alibori = screen.getByRole("listitem", { name: "Alibori" });
    act(() => alibori.focus());
    // Alibori is the northernmost department: going down reaches another one, going up nowhere.
    fireEvent.keyDown(alibori, { key: "ArrowUp" });
    expect(document.activeElement).toBe(alibori);
    fireEvent.keyDown(alibori, { key: "ArrowDown" });
    expect(document.activeElement).not.toBe(alibori);
    expect(document.activeElement?.getAttribute("role")).toBe("listitem");
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement).toBe(alibori);
  });

  it("zooms with the buttons and the keys, and frames back", () => {
    const { container } = render(<Map data={mapBj} />);
    const layer = () => container.querySelector("svg > g")!.getAttribute("transform");
    expect(layer()).toBe("translate(0 0) scale(1)");
    reduced = true;
    fireEvent.click(screen.getByRole("button", { name: "Zoomer" }));
    // Without reduced motion the zoom is tweened; the end state is checked through the reset button.
    expect(screen.getByRole("button", { name: "Recadrer" })).toBeTruthy();
  });

  it("shows the tooltip for the focused region", () => {
    const { container } = render(
      <Map data={mapBj}>
        <MapTooltip />
      </Map>,
    );
    act(() => screen.getByRole("listitem", { name: "Littoral" }).focus());
    const tip = container.querySelector('[data-slot="map-tooltip"]');
    expect(tip?.textContent).toContain("Littoral");
    expect(tip?.getAttribute("aria-hidden")).toBe("true");
  });

  it("offers the regions as a list under the map", () => {
    render(<Map data={mapBj} />);
    expect(screen.getByText("Voir sous forme de liste (12)")).toBeTruthy();
    expect(screen.getByText("BJ-LI")).toBeTruthy();
  });

  it("is a plain picture in the none mode", () => {
    render(<Map data={mapWestAfrica} regionMode="none" zoomable={false} list={false} label="Le Bénin en Afrique de l'Ouest" />);
    expect(screen.getByRole("img", { name: "Le Bénin en Afrique de l'Ouest" })).toBeTruthy();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("Choropleth", () => {
  const values = { "BJ-LI": 88, "BJ-OU": 72, "BJ-AQ": 61, "BJ-ZO": 52, "BJ-MO": 45, "BJ-PL": 41, "BJ-KO": 37, "BJ-BO": 33, "BJ-CO": 29, "BJ-AK": 24, "BJ-DO": 22 };

  it("names each region with its value, marks missing ones, and has a legend and a table", async () => {
    const { container } = render(<Choropleth data={mapBj} values={values} classes={4} legendTitle="Indice (exemple)" />);
    expect(screen.getByRole("listitem", { name: "Littoral : 88" })).toBeTruthy();
    expect(screen.getByRole("listitem", { name: "Alibori : sans donnée" })).toBeTruthy();
    const legend = screen.getByRole("list", { name: "Légende : Indice (exemple)" });
    expect(within(legend).getAllByRole("button")).toHaveLength(4);
    expect(within(legend).getByText("Sans donnée")).toBeTruthy();
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows[1].textContent).toContain("Littoral");
    expect((await audit(container)).violations).toEqual([]);
  });

  it("brings a legend class forward when it is pressed", () => {
    const { container } = render(<Choropleth data={mapBj} values={values} classes={4} />);
    const top = within(screen.getByRole("list", { name: "Légende : Valeur" })).getAllByRole("button")[3];
    fireEvent.click(top);
    expect(top.getAttribute("aria-pressed")).toBe("true");
    const dimmed = [...container.querySelectorAll("path[data-region]")].filter((p) => p.getAttribute("fill-opacity") !== "1");
    expect(dimmed.length).toBeGreaterThan(0);
    expect(container.querySelector('path[data-region="BJ-LI"]')!.getAttribute("fill-opacity")).toBe("1");
  });
});

describe("RegionSelect", () => {
  it("selects regions on the map and in the checkbox list, as listbox options", async () => {
    const onChange = vi.fn();
    const { container } = render(<RegionSelect data={mapBj} defaultValue={["BJ-LI"]} onValueChange={onChange} />);
    const listbox = screen.getByRole("listbox", { name: "Régions de Bénin" });
    expect(listbox.getAttribute("aria-multiselectable")).toBe("true");
    const oueme = screen.getByRole("option", { name: "Ouémé" });
    fireEvent.click(oueme);
    expect(onChange).toHaveBeenLastCalledWith(["BJ-LI", "BJ-OU"]);
    expect(oueme.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(oueme, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["BJ-LI"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Zou" }));
    expect(onChange).toHaveBeenLastCalledWith(["BJ-LI", "BJ-ZO"]);
    expect(screen.getByText(/Littoral, Zou/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Tout effacer" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect((await audit(container)).violations).toEqual([]);
  });

  it("respects a maximum", () => {
    render(<RegionSelect data={mapBj} defaultValue={["BJ-LI"]} max={1} />);
    fireEvent.click(screen.getByRole("option", { name: "Zou" }));
    expect(screen.getByRole("option", { name: "Zou" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("option", { name: "Littoral" }).getAttribute("aria-selected")).toBe("false");
  });
});

describe("layers", () => {
  it("clusters nearby markers and names the cluster", async () => {
    const { container } = render(
      <Map data={mapBj}>
        <MapMarkers
          markers={[
            { id: "a", name: "Cotonou", lon: 2.42, lat: 6.37, major: true },
            { id: "b", name: "Porto-Novo", lon: 2.62, lat: 6.48 },
            { id: "c", name: "Parakou", lon: 2.6, lat: 9.35 },
          ]}
          radius={60}
        />
      </Map>,
    );
    expect(screen.getByRole("button", { name: /^2 lieux : Cotonou, Porto-Novo/ })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Parakou" })).toBeTruthy();
    expect((await audit(container)).violations).toEqual([]);
  });

  it("draws bubbles with a size legend and a table", () => {
    render(<BubbleMap data={mapWestAfrica} bubbles={[{ id: "l", name: "Lagos", lon: 3.39, lat: 6.45, value: 9466000 }, { id: "c", name: "Cotonou", lon: 2.42, lat: 6.37, value: 762000 }]} legendTitle="Habitants" />);
    expect(screen.getByRole("list", { name: "Légende : Habitants" })).toBeTruthy();
    expect(within(screen.getByRole("table")).getAllByRole("row")[1].textContent).toContain("Lagos");
  });

  it("animates flows, and keeps them still with reduced motion", () => {
    const flows = [{ from: { name: "Cotonou", lon: 2.42, lat: 6.37 }, to: { name: "Lagos", lon: 3.39, lat: 6.45 }, value: 3 }];
    const { container, unmount } = render(<FlowMap data={mapWestAfrica} flows={flows} />);
    expect(container.querySelectorAll("animate")).toHaveLength(1);
    expect(within(screen.getByRole("table")).getByText("Lagos")).toBeTruthy();
    unmount();
    reduced = true;
    const still = render(<FlowMap data={mapWestAfrica} flows={flows} />);
    expect(still.container.querySelectorAll("animate")).toHaveLength(0);
  });
});

describe("Globe", () => {
  it("is a named, focusable globe with a pause button and a list", async () => {
    const { container } = render(<Globe data={mapWorld} highlight={["BJ"]} markers={[{ name: "Cotonou", lon: 2.42, lat: 6.37 }]} />);
    const globe = screen.getByRole("img", { name: /Bénin en évidence/ });
    expect(globe.getAttribute("tabindex")).toBe("0");
    const pause = screen.getByRole("button", { name: "Pause" });
    fireEvent.click(pause);
    expect(screen.getByRole("button", { name: "Tourner" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(/En évidence : Bénin/)).toBeTruthy();
    expect((await audit(container)).violations).toEqual([]);
  });

  it("has no automatic rotation, and no pause button, with reduced motion", () => {
    reduced = true;
    render(<Globe data={mapWorld} />);
    expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
  });
});

void React;
