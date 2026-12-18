// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Segmented } from "./segmented";

afterEach(cleanup);

const OPTIONS = [
  { value: "a", label: "Un" },
  { value: "b", label: "Deux" },
  { value: "c", label: "Trois" },
] as const;

function Harness({ radio = false, disabled = false }: { radio?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState<"a" | "b" | "c">("a");
  return <Segmented label="Choix" options={OPTIONS} value={value} onChange={setValue} radio={radio} disabled={disabled} />;
}

describe("Segmented", () => {
  it("toggle buttons: one pressed, a click moves it", () => {
    render(<Harness />);
    const group = screen.getByRole("group", { name: "Choix" });
    expect(group.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Trois" }));
    expect(screen.getByRole("button", { name: "Trois" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Un" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("the chosen option carries the raised tint and the foreground text", () => {
    render(<Harness />);
    const on = screen.getByRole("button", { name: "Un" });
    const off = screen.getByRole("button", { name: "Deux" });
    expect(on.className).toContain("text-foreground");
    expect(off.className).toContain("text-muted-foreground");
    // No thumb measured in jsdom: the chosen button wears the tint itself.
    expect(on.className).toContain("bg-(--seg-thumb)");
    expect(off.className).not.toContain("bg-(--seg-thumb)");
    expect(on.className).not.toMatch(/(^|\s)(ring-1|border)(\s|$)/);
  });

  it("radio group: one tab stop, arrows, Home and End move the choice and the focus", () => {
    render(<Harness radio />);
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    radios[0].focus();
    fireEvent.keyDown(radios[0], { key: "ArrowRight" });
    expect(radios[1].getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(radios[1]);
    fireEvent.keyDown(radios[1], { key: "End" });
    expect(radios[2].getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(radios[2], { key: "ArrowRight" });
    expect(radios[0].getAttribute("aria-checked")).toBe("true");
  });

  it("disabled: no choice can be made", () => {
    render(<Harness disabled />);
    expect(screen.getByRole("button", { name: "Deux" })).toHaveProperty("disabled", true);
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <>
        <Harness />
        <Harness radio />
      </>,
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
