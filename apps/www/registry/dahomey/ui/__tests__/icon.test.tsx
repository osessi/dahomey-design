// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { IconData } from "@/lib/icon-engine";
import { createIcon, Icon, IconStyleProvider, registerIcons } from "../icon";

const ARROW: IconData = { b: ["M5 12H19", "M12 5L19 12L12 19"] };

afterEach(cleanup);

describe("Icon", () => {
  it("is decorative without a name", () => {
    const { container } = render(<Icon icon={ARROW} />);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("an aria-label or a title makes it a named image", () => {
    render(<Icon icon={ARROW} aria-label="Suivant" />);
    expect(screen.getByRole("img", { name: "Suivant" })).toBeTruthy();
    cleanup();
    render(<Icon icon={ARROW} title="Suivant" />);
    expect(screen.getByRole("img", { name: "Suivant" }).getAttribute("aria-hidden")).toBeNull();
  });

  it("takes its style from the provider, and props win", () => {
    const { container } = render(
      <IconStyleProvider value={{ weight: 1.5, line: "dashed" }}>
        <Icon icon={ARROW} />
        <Icon icon={ARROW} weight={2.5} />
      </IconStyleProvider>,
    );
    const [a, b] = container.querySelectorAll("svg");
    expect(a.getAttribute("stroke-width")).toBe("1.5");
    expect(a.getAttribute("stroke-dasharray")).toBeTruthy();
    expect(b.getAttribute("stroke-width")).toBe("2.5");
  });

  it("finds registered icons by name, and createIcon registers them", () => {
    registerIcons({ "test-arrow": ARROW });
    const { container } = render(<Icon name="test-arrow" />);
    expect(container.querySelector("path")?.getAttribute("d")).toBe("M5 12H19");
    const Plus = createIcon("test-plus", { b: ["M12 5V19", "M5 12H19"] });
    const second = render(<Icon name="test-plus" />);
    expect(second.container.querySelectorAll("path")).toHaveLength(2);
    expect(render(<Plus size={32} />).container.querySelector("svg")?.getAttribute("width")).toBe("32");
    expect(render(<Icon name="nope" />).container.innerHTML).toBe("");
  });

  it("takes the duotone fill colour from secondaryColor, as a prop or from the provider", () => {
    const BOX: IconData = { b: [["M4 4H20V20H4Z", 18]] };
    const { container } = render(
      <IconStyleProvider value={{ variant: "duotone", secondaryColor: "brand-3" }}>
        <Icon icon={BOX} />
        <Icon icon={BOX} secondaryColor="#12ab34" color="primary" />
      </IconStyleProvider>,
    );
    const [a, b] = container.querySelectorAll("svg");
    expect(a.querySelector("g")?.getAttribute("style")).toContain("--brand-3");
    expect(b.querySelector("g")?.getAttribute("style")).toBe("color: rgb(18, 171, 52);");
    expect(b.getAttribute("style")).toContain("--primary");
  });
});

