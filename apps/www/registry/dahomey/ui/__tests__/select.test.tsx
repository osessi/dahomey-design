// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../select";

afterEach(cleanup);

const CITIES = [
  { value: "cotonou", label: "Cotonou" },
  { value: "abomey", label: "Abomey" },
  { value: "ouidah", label: "Ouidah" },
];

function CitySelect(props: { onValueChange?: (value: string | null) => void }) {
  return (
    <Select items={CITIES} onValueChange={props.onValueChange}>
      <SelectTrigger aria-label="City">
        <SelectValue placeholder="Pick a city" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Benin</SelectLabel>
          {CITIES.map((city) => (
            <SelectItem key={city.value} value={city.value}>
              {city.label}
            </SelectItem>
          ))}
        </SelectGroup>
        <SelectSeparator />
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("renders closed without accessibility violations", async () => {
    const { container } = render(<CitySelect />);
    expect(screen.getByText("Pick a city")).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("opens on click and selects an option", async () => {
    const onValueChange = vi.fn();
    render(<CitySelect onValueChange={onValueChange} />);
    const trigger = screen.getByRole("combobox", { name: "City" });
    await userEvent.click(trigger);
    const listbox = await screen.findByRole("listbox");
    expect(listbox).toBeTruthy();
    expect(screen.getByText("Benin")).toBeTruthy();

    await userEvent.click(screen.getByRole("option", { name: "Abomey" }));
    expect(onValueChange.mock.calls[0][0]).toBe("abomey");
    await waitFor(() => expect(trigger.textContent).toContain("Abomey"));
  });

  it("opens from the keyboard", async () => {
    render(<CitySelect />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findByRole("listbox")).toBeTruthy();
  });
});
