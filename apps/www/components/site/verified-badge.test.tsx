// @vitest-environment jsdom
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VERIFIED_BADGE_CSS, VerifiedBadge } from "./verified-badge";

const svg = (container: HTMLElement) => container.querySelector("svg") as SVGSVGElement;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("VerifiedBadge", () => {
  it("draws a scalloped rosette and a stroked check, decorative by default", () => {
    const { container } = render(<VerifiedBadge />);
    const el = svg(container);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.getAttribute("role")).toBeNull();
    expect(el.getAttribute("width")).toBe("20");
    expect(el.querySelector(".dh-vb-lobes")).not.toBeNull();
    const check = el.querySelector(".dh-vb-check") as SVGPathElement;
    expect(check.getAttribute("pathLength")).toBe("1");
  });

  it("has 8 lobes: the outline is 8 pairs of arcs", () => {
    const { container } = render(<VerifiedBadge />);
    const d = svg(container).querySelector(".dh-vb-lobes")?.getAttribute("d") ?? "";
    expect(d.match(/[aA]/g)).toHaveLength(8);
  });

  it("becomes an image with a name when labelled", () => {
    const { container } = render(<VerifiedBadge label="Vérifié" size={32} className="x" />);
    const el = svg(container);
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Vérifié");
    expect(el.getAttribute("aria-hidden")).toBeNull();
    expect(el.getAttribute("width")).toBe("32");
    expect(el.getAttribute("class")).toContain("x");
  });

  it("is drawn at once when animate is false", () => {
    const { container } = render(<VerifiedBadge animate={false} />);
    expect(svg(container).dataset.state).toBe("on");
    expect(svg(container).hasAttribute("data-animate")).toBe(false);
  });

  it("draws in when it enters the viewport", () => {
    let trigger: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
          trigger = cb;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const { container } = render(<VerifiedBadge />);
    expect(svg(container).dataset.state).toBe("off");
    expect(svg(container).hasAttribute("data-animate")).toBe(true);
    act(() => trigger([{ isIntersecting: false }]));
    expect(svg(container).dataset.state).toBe("off");
    act(() => trigger([{ isIntersecting: true }]));
    expect(svg(container).dataset.state).toBe("on");
    expect(disconnect).toHaveBeenCalled();
  });

  it("shows on the next frame where IntersectionObserver is missing", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<VerifiedBadge />);
    await waitFor(() => expect(svg(container).dataset.state).toBe("on"));
  });

  it("follows `active` when controlled", () => {
    const { container, rerender } = render(<VerifiedBadge active={false} />);
    expect(svg(container).dataset.state).toBe("off");
    rerender(<VerifiedBadge active />);
    expect(svg(container).dataset.state).toBe("on");
    rerender(<VerifiedBadge active={false} />);
    expect(svg(container).dataset.state).toBe("off");
  });

  it("only hides the badge when scripts run, and stills it under reduced motion", () => {
    expect(VERIFIED_BADGE_CSS).toContain("@media (scripting: enabled)");
    expect(VERIFIED_BADGE_CSS).toMatch(/@media \(prefers-reduced-motion: reduce\)\{[^@]*animation:none/);
  });
});
