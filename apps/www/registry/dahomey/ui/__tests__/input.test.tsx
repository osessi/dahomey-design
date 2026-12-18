// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Input } from "../input";
import { Label } from "../label";
import { Textarea } from "../textarea";

afterEach(cleanup);

describe("Input, Textarea and Label", () => {
  it("render labelled fields without accessibility violations", async () => {
    const { container } = render(
      <form>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" />
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" />
        <Label htmlFor="bad">Invalid</Label>
        <Input id="bad" aria-invalid />
      </form>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it("the label focuses its field, and both accept typing", async () => {
    render(
      <>
        <Label htmlFor="name">Name</Label>
        <Input id="name" />
        <Label htmlFor="note">Note</Label>
        <Textarea id="note" />
      </>,
    );
    await userEvent.click(screen.getByText("Name"));
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    await userEvent.keyboard("Sêssi");
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Sêssi");
    await userEvent.type(screen.getByLabelText("Note"), "Hello");
    expect((screen.getByLabelText("Note") as HTMLTextAreaElement).value).toBe("Hello");
  });

  it("expose shadcn data-slots", () => {
    render(
      <>
        <Label htmlFor="a">A</Label>
        <Input id="a" />
        <Textarea aria-label="B" />
      </>,
    );
    expect(screen.getByLabelText("A").dataset.slot).toBe("input");
    expect(screen.getByLabelText("B").dataset.slot).toBe("textarea");
    expect(screen.getByText("A").dataset.slot).toBe("label");
  });
});
