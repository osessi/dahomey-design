// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { defineFlag, Flag, FLAG_SHAPES, flagMarkup, flagSvg, getFlag, WAVE_CSS, type FlagData } from "../flag";

/** Benin, drawn with ids as the build prefixes them. */
const BJ: FlagData = {
  id: "bj",
  name: "Bénin",
  en: "Benin",
  rect: {
    viewBox: "0 0 640 480",
    body: '<defs><clipPath id="f-bj-rect-a"><path d="M0 0h640v480H0z"/></clipPath></defs><g clip-path="url(#f-bj-rect-a)"><path fill="#319400" d="M0 0h256v480H0z"/><path fill="#ffd600" d="M256 0h384v240H256z"/><path fill="#de2110" d="M256 240h384v240H256z"/></g>',
  },
  square: { viewBox: "0 0 512 512", body: '<path fill="#319400" d="M0 0h205v512H0z"/><path fill="#ffd600" d="M205 0h307v256H205z"/><path fill="#de2110" d="M205 256h307v256H205z"/>' },
};
const ONLY_CIRCLE: FlagData = {
  id: "ewe",
  name: "Peuple éwé",
  circle: { viewBox: "0 0 512 512", body: '<mask id="f-ewe-circle-a"><circle cx="256" cy="256" r="256" fill="#fff"/></mask><g mask="url(#f-ewe-circle-a)"><path fill="#0a0" d="M0 0h512v512H0z"/></g>' },
};

afterEach(cleanup);

describe("Flag", () => {
  it("draws a registered flag by code, named by its name", () => {
    defineFlag(BJ);
    expect(getFlag("BJ")).toBe(BJ);
    render(<Flag code="bj" />);
    const svg = screen.getByRole("img", { name: "Bénin" });
    expect(svg.getAttribute("viewBox")).toBe("0 0 640 480");
    expect(svg.getAttribute("width")).toBe("32");
    expect(svg.getAttribute("height")).toBe("24");
  });

  it("every shape has its frame", () => {
    const boxes = Object.fromEntries(FLAG_SHAPES.map((s) => [s, flagMarkup(BJ, s).viewBox]));
    expect(boxes).toMatchObject({ rect: "0 0 640 480", square: "0 0 512 512", circle: "0 0 512 512", rounded: "0 0 512 512" });
    expect(boxes.wave).toMatch(/^0 -\d+ 640 \d+$/);
    expect(flagMarkup(BJ, "circle").inner).toContain('<circle cx="256" cy="256" r="256"/>');
    expect(flagMarkup(BJ, "rounded").inner).toContain('rx="96"');
  });

  it("each instance owns its ids", () => {
    const { container } = render(
      <>
        <Flag flag={BJ} />
        <Flag flag={BJ} shape="circle" />
        <Flag flag={BJ} shape="wave" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(container.innerHTML).not.toContain("f-bj-rect-a");
    // Every reference points to an id of the same svg.
    for (const svg of container.querySelectorAll("svg")) {
      const own = new Set([...svg.querySelectorAll("[id]")].map((el) => el.id));
      for (const m of svg.innerHTML.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) expect(own.has(m[1] ?? m[2])).toBe(true);
    }
  });

  it("the wave is real motion, and still under reduced motion", () => {
    const { container } = render(<Flag flag={BJ} shape="wave" strips={12} />);
    const strips = container.querySelectorAll(".dh-flag-cloth");
    expect(strips).toHaveLength(12);
    // Strips start at different points of the wave, and the pole end moves least.
    const delays = [...strips].map((s) => (s as HTMLElement).style.animationDelay);
    expect(new Set(delays).size).toBe(12);
    const amps = [...strips].map((s) => Number((s as HTMLElement).style.getPropertyValue("--a")));
    expect(amps[0]).toBeLessThan(amps[11]);
    expect(container.querySelector("style")?.textContent).toBe(WAVE_CSS);
    expect(WAVE_CSS).toContain("@media (prefers-reduced-motion:reduce){.dh-flag-cloth,.dh-flag-fold{animation:none}}");
    // The still frame is a wave, not a flat flag.
    expect([...strips].map((s) => (s as HTMLElement).style.transform).filter((t) => t !== "translateY(0px)").length).toBeGreaterThan(6);
  });

  it("a flag drawn only as a circle still fills every shape", () => {
    expect(flagMarkup(ONLY_CIRCLE, "rect").viewBox).toBe("0 0 512 512");
    expect(flagMarkup(ONLY_CIRCLE, "square").inner).toContain('preserveAspectRatio="xMidYMid slice"');
    expect(flagMarkup(ONLY_CIRCLE, "wave").inner).toContain("dh-flag-cloth");
  });

  it("an unknown code gives a placeholder, not a crash", () => {
    render(<Flag code="zz" shape="circle" />);
    expect(screen.getByRole("img", { name: "zz" }).getAttribute("data-flag")).toBe("zz");
  });

  it("a standalone SVG escapes its title", () => {
    const svg = flagSvg({ ...BJ, name: 'A <b> & "c"' }, "square");
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"')).toBe(true);
    expect(svg).toContain("<title>A &lt;b&gt; &amp; &quot;c&quot;</title>");
  });

  it("has no axe violations in any shape", async () => {
    const { container } = render(
      <div>
        {FLAG_SHAPES.map((s) => (
          <Flag key={s} flag={BJ} shape={s} />
        ))}
        <Flag flag={BJ} aria-hidden />
      </div>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
