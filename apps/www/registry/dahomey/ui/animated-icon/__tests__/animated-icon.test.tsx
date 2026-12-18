// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { ANIMATED_ICONS } from "@/components/animated-icons/icons";
import { ICON_ENTRIES } from "@/lib/animated-icons/items";
import { type AnimatedIconHandle, useIconTrigger } from "../animated-icon";
import { BellIcon } from "../bell";

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(cleanup);

describe("animated icons", () => {
  it("has one component per documented icon", () => {
    expect(Object.keys(ANIMATED_ICONS).sort()).toEqual(ICON_ENTRIES.map((e) => e.name).sort());
  });

  for (const entry of ICON_ENTRIES)
    it(`${entry.name}: renders a decorative svg at its size and exposes start and stop`, () => {
      const Icon = ANIMATED_ICONS[entry.name];
      const ref = React.createRef<AnimatedIconHandle>();
      const { container } = render(<Icon ref={ref} size={32} className="text-primary" />);
      const root = container.querySelector('[data-slot="animated-icon"]')!;
      expect(root.className).toBe("text-primary");
      const svg = root.querySelector("svg")!;
      expect(svg.getAttribute("width")).toBe("32");
      expect(svg.closest('[aria-hidden="true"]') ?? svg.getAttribute("aria-hidden")).toBeTruthy();
      expect(typeof ref.current?.start).toBe("function");
      expect(typeof ref.current?.stop).toBe("function");
      act(() => {
        ref.current!.start();
        fireEvent.mouseEnter(root);
        fireEvent.mouseLeave(root);
      });
    });

  it("lets a parent play the icon it holds, and leaves the icon's own hover off", () => {
    const start = vi.fn();
    const stop = vi.fn();
    const Fake = React.forwardRef<AnimatedIconHandle>(function Fake(_, ref) {
      React.useImperativeHandle(ref, () => ({ start, stop }));
      return <span data-testid="icon" />;
    });
    function Button() {
      const { iconRef, triggerProps } = useIconTrigger();
      return (
        <button type="button" {...triggerProps}>
          <Fake ref={iconRef} />
          Notifications
        </button>
      );
    }
    render(<Button />);
    const button = screen.getByRole("button", { name: "Notifications" });
    fireEvent.mouseEnter(button);
    expect(start).toHaveBeenCalledTimes(1);
    fireEvent.mouseLeave(button);
    expect(stop).toHaveBeenCalledTimes(1);
    fireEvent.focus(button);
    expect(start).toHaveBeenCalledTimes(2);
  });

  it("binds no hover handler with trigger=manual", () => {
    const ref = React.createRef<AnimatedIconHandle>();
    const spy = vi.fn();
    render(
      <div onMouseOver={spy}>
        <BellIcon ref={ref} trigger="manual" data-testid="bell" />
      </div>,
    );
    const el = screen.getByTestId("bell");
    // React exposes props on the DOM node's fiber key; a manual icon has none of the hover handlers.
    const props = Object.entries(el).find(([k]) => k.startsWith("__reactProps"))?.[1] as Record<string, unknown>;
    expect(props.onMouseEnter).toBeUndefined();
    expect(props.onFocus).toBeUndefined();
  });

  it("adds nothing to the accessibility tree: the button keeps its own name", async () => {
    const { container } = render(
      <button type="button">
        <BellIcon size={16} />
        Notifications
      </button>,
    );
    expect(screen.getByRole("button").textContent).toBe("Notifications");
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});
