// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../tabs";

afterEach(cleanup);

// jsdom has no layout: give each tab a fixed slot (96px wide, side by side) so the
// indicator has something to measure.
const TAB_WIDTH = 96;
const tabIndex = (el: Element) => (el.getAttribute("role") === "tab" ? [...el.parentElement!.children].filter((c) => c.getAttribute("role") === "tab").indexOf(el) : -1);
const saved: Record<string, PropertyDescriptor | undefined> = {};
beforeAll(() => {
  const proto = HTMLElement.prototype;
  for (const key of ["offsetLeft", "offsetWidth", "offsetHeight"]) saved[key] = Object.getOwnPropertyDescriptor(proto, key);
  Object.defineProperty(proto, "offsetLeft", { configurable: true, get() { const i = tabIndex(this); return i < 0 ? 0 : i * TAB_WIDTH; } });
  Object.defineProperty(proto, "offsetWidth", { configurable: true, get() { return tabIndex(this) < 0 ? TAB_WIDTH * 3 : TAB_WIDTH; } });
  Object.defineProperty(proto, "offsetHeight", { configurable: true, get() { return 30; } });
  saved.rect = Object.getOwnPropertyDescriptor(Element.prototype, "getBoundingClientRect");
  Element.prototype.getBoundingClientRect = function () {
    const i = tabIndex(this);
    const left = i < 0 ? 0 : i * TAB_WIDTH;
    const width = i < 0 ? TAB_WIDTH * 3 : TAB_WIDTH;
    return { x: left, y: 0, left, top: 0, width, height: 30, right: left + width, bottom: 30, toJSON() {} } as DOMRect;
  };
});
afterAll(() => {
  for (const key of ["offsetLeft", "offsetWidth", "offsetHeight"]) {
    if (saved[key]) Object.defineProperty(HTMLElement.prototype, key, saved[key]!);
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[key];
  }
  if (saved.rect) Object.defineProperty(Element.prototype, "getBoundingClientRect", saved.rect);
});

function Example() {
  return (
    <Tabs defaultValue="preview">
      <TabsList aria-label="View">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
        <TabsTrigger value="api">API</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">The live render.</TabsContent>
      <TabsContent value="code">The real code.</TabsContent>
      <TabsContent value="api">Props and defaults.</TabsContent>
    </Tabs>
  );
}

const indicator = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="tabs-indicator"]')!;

describe("Tabs", () => {
  it("renders a tablist with its tabs and the active panel", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "View" })).toBeTruthy();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("The live render.");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("moves between tabs with the arrow keys, wrapping, and shows the matching panel", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Preview" }));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Code" }));
    expect(screen.getByRole("tab", { name: "Code" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("The real code.");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Preview" }));
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "API" }).getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected")).toBe("true");
  });

  it("renders one sliding indicator that follows the active tab", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    // Let the indicator measure after mount.
    await act(async () => {});
    const ind = indicator(container);
    expect(ind).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="tabs-indicator"]')).toHaveLength(1);
    expect(ind.getAttribute("aria-hidden") === "true" || ind.getAttribute("role") === "presentation").toBe(true);
    expect(ind.style.getPropertyValue("--active-tab-left")).toBe("0px");
    expect(ind.style.getPropertyValue("--active-tab-width")).toBe(`${TAB_WIDTH}px`);

    await user.click(screen.getByRole("tab", { name: "API" }));
    expect(indicator(container).style.getPropertyValue("--active-tab-left")).toBe(`${TAB_WIDTH * 2}px`);

    await user.keyboard("{ArrowLeft}");
    expect(indicator(container).style.getPropertyValue("--active-tab-left")).toBe(`${TAB_WIDTH}px`);
  });

  it("slides with a transition that reduced motion switches off", async () => {
    const { container } = render(<Example />);
    await act(async () => {});
    const cls = indicator(container).className;
    expect(cls).toMatch(/transition-/);
    expect(cls).toMatch(/motion-reduce:transition-none/);
  });

  it("supports the line variant", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList variant="line" aria-label="Line">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByRole("tablist").getAttribute("data-variant")).toBe("line");
  });
});
