// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import kpo from "./characters/kpo";
import munch from "./characters/munch";
import { Mascot } from "./mascot";

afterEach(cleanup);

describe("Mascot", () => {
  it("is a named image with its character, material and mood", async () => {
    const { container } = render(<Mascot character={kpo} material="clay" mood="waving" label="Kpo" size={120} />);
    const el = screen.getByRole("img", { name: "Kpo" });
    expect(el.dataset.mascot).toBe("kpo");
    expect(el.dataset.material).toBe("clay");
    expect(el.dataset.mood).toBe("waving");
    expect(el.style.width).toBe("120px");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("uses the character's own material by default, and is decorative without a label", () => {
    const { container } = render(<Mascot character={munch} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.dataset.material).toBe("plush");
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("drops its canvas when WebGL2 is not available", async () => {
    const { container } = render(<Mascot character={munch} label="Munch" />);
    await vi.waitFor(() => expect(container.querySelector("[data-failed]")).not.toBeNull());
    expect(container.querySelector("canvas")).toBeNull();
  });
});
