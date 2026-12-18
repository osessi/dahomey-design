// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Label } from "../label";
import { Switch } from "../switch";

afterEach(cleanup);

describe("Switch", () => {
  it("renders both sizes without accessibility violations", async () => {
    const { container } = render(
      <div>
        <Label>
          <Switch defaultChecked /> Automatic updates
        </Label>
        <Switch size="sm" aria-label="Sounds" />
      </div>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it("toggles with the keyboard (Space and Enter)", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Airplane mode" onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole("switch", { name: "Airplane mode" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");

    await userEvent.tab();
    expect(document.activeElement).toBe(toggle);
    await userEvent.keyboard(" ");
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    await userEvent.keyboard("{Enter}");
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });

  it("does not toggle when disabled", async () => {
    render(<Switch aria-label="Locked" disabled />);
    const toggle = screen.getByRole("switch");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });
});
