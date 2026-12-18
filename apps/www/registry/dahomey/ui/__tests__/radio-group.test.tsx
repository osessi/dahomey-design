// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Label } from "../label";
import { RadioGroup, RadioGroupItem } from "../radio-group";

afterEach(cleanup);

function Plans(props: React.ComponentProps<typeof RadioGroup>) {
  return (
    <RadioGroup aria-label="Plan" defaultValue="free" {...props}>
      {["free", "team", "pro"].map((value) => (
        <Label key={value}>
          <RadioGroupItem value={value} /> {value}
        </Label>
      ))}
    </RadioGroup>
  );
}

describe("RadioGroup", () => {
  it("renders without accessibility violations", async () => {
    const { container } = render(<Plans />);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("moves the selection with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<Plans onValueChange={onValueChange} />);
    const free = screen.getByRole("radio", { name: "free" });
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
    expect(free.getAttribute("aria-checked")).toBe("true");

    await userEvent.tab();
    expect(document.activeElement).toBe(free);
    await userEvent.keyboard("{ArrowDown}");
    const team = screen.getByRole("radio", { name: "team" });
    expect(document.activeElement).toBe(team);
    expect(team.getAttribute("aria-checked")).toBe("true");
    expect(free.getAttribute("aria-checked")).toBe("false");
    expect(onValueChange.mock.calls.at(-1)?.[0]).toBe("team");
  });

  it("selects on click", async () => {
    render(<Plans />);
    await userEvent.click(screen.getByText("pro"));
    expect(screen.getByRole("radio", { name: "pro" }).getAttribute("aria-checked")).toBe("true");
  });
});
