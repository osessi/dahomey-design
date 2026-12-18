// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Checkbox } from "../checkbox";
import { Label } from "../label";

afterEach(cleanup);

describe("Checkbox", () => {
  it("renders labelled checkboxes without accessibility violations", async () => {
    const { container } = render(
      <div>
        <Label>
          <Checkbox defaultChecked /> Accept the terms
        </Label>
        <Label>
          <Checkbox indeterminate /> Select all
        </Label>
        <Checkbox aria-label="Disabled" disabled />
      </div>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it("toggles with the keyboard (Space)", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Label>
        <Checkbox onCheckedChange={onCheckedChange} /> Newsletter
      </Label>,
    );
    const box = screen.getByRole("checkbox", { name: "Newsletter" });
    expect(box.getAttribute("aria-checked")).toBe("false");
    await userEvent.tab();
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("true");
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange.mock.calls[0][0]).toBe(true);
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("false");
  });

  it("toggles when its label is clicked, and shows mixed when indeterminate", async () => {
    render(
      <>
        <Label>
          <Checkbox /> Updates
        </Label>
        <Checkbox aria-label="All" indeterminate />
      </>,
    );
    await userEvent.click(screen.getByText("Updates"));
    expect(screen.getByRole("checkbox", { name: "Updates" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("checkbox", { name: "All" }).getAttribute("aria-checked")).toBe("mixed");
  });
});
