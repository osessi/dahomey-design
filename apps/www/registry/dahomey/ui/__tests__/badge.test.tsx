// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Badge, badgeVariants } from "../badge";

afterEach(cleanup);

const VARIANTS = ["default", "secondary", "tonal", "outline", "destructive", "ghost", "silver", "link"] as const;

describe("Badge", () => {
  it("renders a span with its text in every variant", () => {
    render(
      <div>
        {VARIANTS.map((v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        ))}
      </div>,
    );
    for (const v of VARIANTS) {
      const el = screen.getByText(v);
      expect(el.tagName).toBe("SPAN");
      expect(el.getAttribute("data-slot")).toBe("badge");
    }
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <p>
        {VARIANTS.map((v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        ))}
      </p>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it("silver uses the shared silver hairline class", () => {
    render(<Badge variant="silver">New</Badge>);
    expect(screen.getByText("New").className).toContain("dahomey-silver");
    expect(badgeVariants({ variant: "default" })).not.toContain("dahomey-silver");
  });

  it("has no border by default", () => {
    expect(badgeVariants()).not.toMatch(/(^|\s)border(\s|$)/);
  });

  it("renders as another element", () => {
    render(<Badge render={<a href="/changelog" />}>Updated</Badge>);
    const link = screen.getByRole("link", { name: "Updated" });
    expect(link.getAttribute("data-slot")).toBe("badge");
  });
});
