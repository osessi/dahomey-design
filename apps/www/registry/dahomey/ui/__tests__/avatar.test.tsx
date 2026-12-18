// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "../avatar";

afterEach(cleanup);

describe("Avatar", () => {
  it("shows the fallback while the image is not loaded (jsdom never loads images)", async () => {
    render(
      <Avatar>
        <AvatarImage src="/me.png" alt="Sêssi" />
        <AvatarFallback>SK</AvatarFallback>
      </Avatar>,
    );
    expect(await screen.findByText("SK")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("has three sizes", () => {
    const { container } = render(
      <>
        <Avatar size="sm"><AvatarFallback>A</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>B</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarFallback>C</AvatarFallback></Avatar>
      </>,
    );
    const sizes = [...container.querySelectorAll('[data-slot="avatar"]')].map((el) => el.getAttribute("data-size"));
    expect(sizes).toEqual(["sm", "default", "lg"]);
  });

  it("has no axe violations in a group with a badge and a count", async () => {
    const { container } = render(
      <AvatarGroup aria-label="Team">
        <Avatar>
          <AvatarFallback>AF</AvatarFallback>
          <AvatarBadge aria-label="Online" role="img" />
        </Avatar>
        <Avatar><AvatarFallback>KO</AvatarFallback></Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>,
    );
    await screen.findByText("AF");
    expect((await axe(container)).violations).toEqual([]);
    expect(container.querySelector('[data-slot="avatar-group"]')?.getAttribute("role")).toBe("group");
  });
});
