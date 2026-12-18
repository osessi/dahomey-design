// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Kbd, KbdGroup } from "../kbd";

afterEach(cleanup);

describe("Kbd", () => {
  it("renders a kbd element", () => {
    render(<Kbd>Esc</Kbd>);
    const el = screen.getByText("Esc");
    expect(el.tagName).toBe("KBD");
    expect(el.getAttribute("data-slot")).toBe("kbd");
  });

  it("groups keys of a shortcut in a nested kbd", () => {
    const { container } = render(
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );
    const group = container.querySelector('[data-slot="kbd-group"]')!;
    expect(group.tagName).toBe("KBD");
    expect(group.querySelectorAll("kbd")).toHaveLength(2);
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        Press <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> to search, <Kbd>Esc</Kbd> to close.
      </p>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
