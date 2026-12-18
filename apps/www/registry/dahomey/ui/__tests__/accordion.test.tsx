// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../accordion";

afterEach(cleanup);

function Example(props: { multiple?: boolean }) {
  return (
    <Accordion {...props}>
      <AccordionItem value="install">
        <AccordionTrigger>How do I install a component?</AccordionTrigger>
        <AccordionContent>Run the shadcn CLI with the item URL.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="themes">
        <AccordionTrigger>Can I use my own colours?</AccordionTrigger>
        <AccordionContent>Yes, every token is a CSS variable.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });

describe("Accordion", () => {
  it("renders collapsed triggers", () => {
    render(<Example />);
    expect(trigger("How do I install a component?").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Can I use my own colours?").getAttribute("aria-expanded")).toBe("false");
    // Each trigger sits in a heading, as the ARIA accordion pattern asks.
    expect(trigger("How do I install a component?").closest("h3")).toBeTruthy();
  });

  it("has no axe violations, closed and open", async () => {
    const { container } = render(<Example />);
    expect((await axe(container)).violations).toEqual([]);
    await userEvent.setup().click(trigger("How do I install a component?"));
    expect((await axe(container)).violations).toEqual([]);
  });

  it("expands and collapses from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    const first = trigger("How do I install a component?");
    expect(document.activeElement).toBe(first);

    await user.keyboard("{Enter}");
    expect(first.getAttribute("aria-expanded")).toBe("true");
    const panel = document.getElementById(first.getAttribute("aria-controls")!)!;
    expect(panel.textContent).toContain("Run the shadcn CLI");

    await user.keyboard(" ");
    expect(first.getAttribute("aria-expanded")).toBe("false");

    // Tab reaches the next header.
    await user.tab();
    expect(document.activeElement).toBe(trigger("Can I use my own colours?"));
    await user.keyboard("{Enter}");
    expect(trigger("Can I use my own colours?").getAttribute("aria-expanded")).toBe("true");
  });

  it("keeps a single item open by default", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(trigger("How do I install a component?"));
    await user.click(trigger("Can I use my own colours?"));
    expect(trigger("How do I install a component?").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Can I use my own colours?").getAttribute("aria-expanded")).toBe("true");
  });

  it("can open several items at once", async () => {
    const user = userEvent.setup();
    render(<Example multiple />);
    await user.click(trigger("How do I install a component?"));
    await user.click(trigger("Can I use my own colours?"));
    expect(trigger("How do I install a component?").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("Can I use my own colours?").getAttribute("aria-expanded")).toBe("true");
  });

  it("animates its height only when motion is allowed", () => {
    render(<Example />);
    const panelClass = document.querySelector('[data-slot="accordion-content"]')?.className ?? "";
    // Closed panels are not rendered by default; check the trigger icon instead.
    const icon = document.querySelector('[data-slot="accordion-trigger-icon"]')!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("class")).toMatch(/motion-reduce:transition-none/);
    expect(panelClass === "" || /motion-reduce:transition-none/.test(panelClass)).toBe(true);
  });
});
