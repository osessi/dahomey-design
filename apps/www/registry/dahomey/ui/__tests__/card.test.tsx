// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../card";

afterEach(cleanup);

function Example(props: { size?: "default" | "sm" }) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Monthly revenue</CardTitle>
        <CardDescription>Across all workspaces</CardDescription>
        <CardAction>
          <button type="button">Export</button>
        </CardAction>
      </CardHeader>
      <CardContent>12,480 €</CardContent>
      <CardFooter>Updated 2 minutes ago</CardFooter>
    </Card>
  );
}

describe("Card", () => {
  it("renders every slot", () => {
    const { container } = render(<Example />);
    for (const slot of ["card", "card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`), slot).toBeTruthy();
    }
    expect(screen.getByText("Monthly revenue")).toBeTruthy();
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("is a flat surface: no border, ring or shadow", () => {
    const { container } = render(<Example />);
    const card = container.querySelector('[data-slot="card"]')!;
    expect(card.className).toContain("bg-card");
    expect(card.className).not.toMatch(/(^|\s)(border|ring|shadow)(-|\s|$)/);
  });

  it("has a compact size and passes through props", () => {
    const { container } = render(<Example size="sm" />);
    const card = container.querySelector('[data-slot="card"]')!;
    expect(card.getAttribute("data-size")).toBe("sm");
    render(<Card aria-label="Plan" className="custom" />);
    expect(screen.getByLabelText("Plan").className).toContain("custom");
  });
});
