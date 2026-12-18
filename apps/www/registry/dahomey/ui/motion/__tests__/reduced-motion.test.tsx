// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

// Motion reads prefers-reduced-motion once per page: answer `reduce` before anything loads.
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: query.includes("prefers-reduced-motion"),
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
}));

const { AnimatedList } = await import("../animated-list");
const { StreamingText } = await import("../streaming-text");
const { TextEffect } = await import("../text-effect");
const { Odometer } = await import("../odometer");
const { Marquee } = await import("../marquee");

afterEach(cleanup);
afterAll(() => vi.unstubAllGlobals());

describe("under reduced motion", () => {
  it("TextEffect renders plain text", () => {
    render(<TextEffect per="char">Calme</TextEffect>);
    expect(screen.getByText("Calme").tagName).toBe("P");
  });

  it("AnimatedList shows every item at once, newest first", () => {
    render(
      <AnimatedList label="Activité">
        <span key="a">A</span>
        <span key="b">B</span>
        <span key="c">C</span>
      </AnimatedList>,
    );
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["C", "B", "A"]);
  });

  it("StreamingText shows the whole text and completes at once", () => {
    const done = vi.fn();
    const { container } = render(<StreamingText text="Trois mots ici" onComplete={done} />);
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("Trois mots ici");
    expect(done).toHaveBeenCalledOnce();
  });

  it("Odometer shows the digits without rollers", () => {
    const { container } = render(<Odometer value={42} />);
    expect(container.querySelectorAll(".flex-col")).toHaveLength(0);
    expect([...container.querySelectorAll('[aria-hidden="true"] .absolute')].map((d) => d.textContent).join("")).toBe("42");
  });

  it("Marquee is still and scrolls by hand, with a single copy", () => {
    render(
      <Marquee label="Bande">
        <span>Gbe</span>
      </Marquee>,
    );
    const region = screen.getByRole("region", { name: "Bande" });
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(screen.getAllByText("Gbe")).toHaveLength(1);
  });
});
