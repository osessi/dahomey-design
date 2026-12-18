// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { botFromSeed, BOT_STATES, BOT_STYLES } from "@/registry/dahomey/ui/bot-model";
import { BotAvatar, followerCount } from "../bot-avatar";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function reduce(on: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: on && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const svgOf = (container: HTMLElement) => container.querySelector("svg.dhb") as SVGSVGElement;

describe("BotAvatar", () => {
  it("is an image named by its seed, without accessibility violations", async () => {
    reduce(false);
    const { container } = render(<BotAvatar seed="Agbo" />);
    expect(screen.getByRole("img", { name: "Agbo" })).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("is hidden from assistive technology with alt=\"\"", async () => {
    reduce(false);
    const { container } = render(<BotAvatar seed="Agbo" alt="" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(svgOf(container).getAttribute("aria-hidden")).toBe("true");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("renders the same markup for the same seed, and the seed's parts", () => {
    const a = renderToStaticMarkup(<BotAvatar seed="support-agent" />);
    const b = renderToStaticMarkup(<BotAvatar seed="support-agent" />);
    expect(a).toBe(b);
    expect(a).not.toBe(renderToStaticMarkup(<BotAvatar seed="sales-agent" />));
    reduce(false);
    const { container } = render(<BotAvatar seed="support-agent" />);
    const parts = botFromSeed("support-agent");
    const svg = svgOf(container);
    expect(svg.dataset.head).toBe(parts.head);
    expect(svg.dataset.eyes).toBe(parts.eyes);
    expect(svg.dataset.mouth).toBe(parts.mouth);
  });

  it("takes parts by hand, sizes, variants and custom colours", () => {
    reduce(false);
    for (const variant of BOT_STYLES) {
      const { container, unmount } = render(<BotAvatar seed="x" variant={variant} parts={{ eyes: "almond", head: "hex" }} size="xl" color="#123456" />);
      const svg = svgOf(container);
      expect(svg.dataset.variant).toBe(variant);
      expect(svg.dataset.eyes).toBe("almond");
      expect(svg.dataset.head).toBe("hex");
      expect(svg.getAttribute("width")).toBe("80");
      expect(svg.innerHTML).toContain("#123456");
      unmount();
    }
    const { container } = render(<BotAvatar seed="x" size={24} background={false} />);
    expect(svgOf(container).getAttribute("width")).toBe("24");
    expect(svgOf(container).querySelector('[data-bot-layer="tile"]')).toBeNull();
  });

  it("follows the theme: colours are the theme's CSS variables", () => {
    reduce(false);
    const { container } = render(<BotAvatar seed="x" parts={{ tone: "brand-3" }} />);
    expect(svgOf(container).innerHTML).toContain("var(--brand-3, var(--primary))");
  });

  it("blinks at its own pace", () => {
    reduce(false);
    const { container } = render(<BotAvatar seed="blinker" />);
    const svg = svgOf(container);
    expect(svg.querySelector('[data-bot-layer="blink"]')).not.toBeNull();
    expect(svg.style.getPropertyValue("--dhb-blink")).toMatch(/^\d+(\.\d+)?s$/);
    // The motion is a stylesheet shared by every bot, with a reduced-motion rule.
    const css = document.querySelector('style[data-href="dahomey-bot-avatar"], style[href="dahomey-bot-avatar"]')?.textContent ?? "";
    expect(css).toContain("@keyframes dhb-blink");
    expect(css).toContain("prefers-reduced-motion:reduce");
  });

  it.each(BOT_STATES)("shows the %s state", (state) => {
    reduce(false);
    const { container } = render(<BotAvatar seed="states" parts={{ mouth: "smile" }} state={state} />);
    const svg = svgOf(container);
    expect(svg.dataset.state).toBe(state);
    const has = (id: string) => svg.querySelector(`[data-bot-layer="${id}"]`) !== null;
    expect(has("speech")).toBe(state === "speaking");
    expect(has("think")).toBe(state === "thinking");
    expect(has("waves")).toBe(state === "listening");
  });

  it("its eyes follow the pointer, then not under reduced motion", () => {
    reduce(false);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    const { container, unmount } = render(<BotAvatar seed="eyes" size={100} />);
    const svg = svgOf(container);
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    act(() => {
      window.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: 600, clientY: 50 }));
    });
    const pupils = svg.querySelector('[data-bot-layer="pupils"]') as SVGGElement;
    expect(pupils.style.transform).toBe("translate(1.6px)");
    unmount();

    reduce(true);
    const still = render(<BotAvatar seed="eyes" size={100} />);
    const svg2 = svgOf(still.container);
    svg2.getBoundingClientRect = svg.getBoundingClientRect;
    act(() => {
      window.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: 600, clientY: 50 }));
    });
    expect((svg2.querySelector('[data-bot-layer="pupils"]') as SVGGElement).style.transform).toBe("");
  });

  it("shares one pointermove listener between all the bots, and removes it with the last one", () => {
    reduce(false);
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const moves = (spy: typeof add) => spy.mock.calls.filter(([type]) => type === "pointermove").length;
    const { unmount } = render(
      <div>
        {Array.from({ length: 30 }, (_, i) => (
          <BotAvatar key={i} seed={`bot-${i}`} />
        ))}
      </div>,
    );
    expect(followerCount()).toBe(30);
    expect(moves(add)).toBe(1);
    unmount();
    expect(followerCount()).toBe(0);
    expect(moves(remove)).toBe(1);
    add.mockRestore();
    remove.mockRestore();
  });

  it("reads every rect before writing any transform, and skips bots off screen", () => {
    reduce(false);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (frames.push(cb), frames.length));
    let callback: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: IntersectionObserverCallback) {
          callback = cb;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const { container } = render(
      <div>
        <BotAvatar seed="a" />
        <BotAvatar seed="b" />
        <BotAvatar seed="c" />
      </div>,
    );
    const svgs = [...container.querySelectorAll("svg.dhb")] as SVGSVGElement[];
    const log: string[] = [];
    svgs.forEach((svg, i) => {
      svg.getBoundingClientRect = () => (log.push(`read ${i}`), { left: i * 100, top: 0, width: 40, height: 40, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => ({}) });
      const pupils = svg.querySelector('[data-bot-layer="pupils"]') as SVGGElement;
      const style = pupils.style;
      Object.defineProperty(pupils, "style", { value: new Proxy(style, { set: (t, k, v) => (k === "transform" && log.push(`write ${i}`), Reflect.set(t, k, v)) }) });
    });
    // The third bot scrolls out of view.
    act(() => callback([{ target: svgs[2], isIntersecting: false } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
    act(() => {
      window.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: 900, clientY: 20 }));
      window.dispatchEvent(Object.assign(new Event("pointermove"), { clientX: 950, clientY: 20 }));
    });
    expect(frames).toHaveLength(1);
    act(() => frames[0](0));
    expect(log).toEqual(["read 0", "read 1", "write 0", "write 1"]);
  });

  it("says its state in its accessible name, and is never silently decorative", () => {
    reduce(false);
    const { rerender } = render(<BotAvatar seed="Agbo" state="thinking" />);
    expect(screen.getByRole("img", { name: "Agbo, thinking" })).toBeTruthy();
    rerender(<BotAvatar seed="Agbo" state="speaking" stateLabels={{ speaking: "parle" }} />);
    expect(screen.getByRole("img", { name: "Agbo, parle" })).toBeTruthy();
    rerender(<BotAvatar seed="Agbo" state="idle" />);
    expect(screen.getByRole("img", { name: "Agbo" })).toBeTruthy();
    rerender(<BotAvatar seed="" />);
    expect(screen.getByRole("img", { name: "Bot" })).toBeTruthy();
  });

  it("inline parts with the same content keep the drawing", () => {
    reduce(false);
    const { container, rerender } = render(<BotAvatar seed="x" parts={{ eyes: "almond" }} />);
    const head = container.querySelector('[data-bot-layer="head"] > *');
    rerender(<BotAvatar seed="x" parts={{ eyes: "almond" }} />);
    expect(container.querySelector('[data-bot-layer="head"] > *')).toBe(head);
    rerender(<BotAvatar seed="x" parts={{ eyes: "almond", head: "hex" }} />);
    expect(svgOf(container).dataset.head).toBe("hex");
  });
});
