import { describe, expect, it } from "vitest";
import { hasIds, jsxName, parseSvg, toJsx } from "./svg-jsx";

describe("cleaned SVG to JSX", () => {
  it("parses elements, attributes, entities and text", () => {
    const tree = parseSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>.a{fill:red}</style><text x="1">A &amp; B</text><path class="a" fill-rule="evenodd" d="M0 0h1"/></svg>`);
    expect(tree.tag).toBe("svg");
    expect(tree.children).toHaveLength(3);
    expect(tree.children[1]).toEqual({ tag: "text", attrs: [["x", "1"]], children: [{ text: "A & B" }] });
  });

  it("refuses what the build never outputs", () => {
    for (const bad of [
      `<svg viewBox="0 0 1 1"><path d="M0 0"></svg>`,
      `<?xml version="1.0"?><svg viewBox="0 0 1 1"/>`,
      `<svg viewBox="0 0 1 1"/><svg viewBox="0 0 1 1"/>`,
      `<g/>`,
      `<svg viewBox='0 0 1 1'/>`,
    ]) {
      expect(() => parseSvg(bad), bad).toThrow();
    }
  });

  it("names React props", () => {
    expect(jsxName("class")).toBe("className");
    expect(jsxName("fill-rule")).toBe("fillRule");
    expect(jsxName("stop-color")).toBe("stopColor");
    expect(jsxName("xml:space")).toBe("xmlSpace");
    expect(jsxName("xmlns:xlink")).toBeNull();
    expect(jsxName("onclick")).toBeNull();
    expect(jsxName("aria-hidden")).toBe("aria-hidden");
  });

  it("gives every instance its own ids", () => {
    const tree = parseSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><clipPath id="lg-x-a"><path d="M0 0h5v5H0z"/></clipPath></defs><g clip-path="url(#lg-x-a)" style="fill:url(#lg-x-a)"><path d="M0 0h1v1z"/></g></svg>`,
    );
    expect(hasIds(tree)).toBe(true);
    const jsx = toJsx(tree, 0, { ids: { prefix: "lg-x-" } });
    expect(jsx).toContain('id={uid + "a"}');
    expect(jsx).toContain('clipPath={"url(#" + uid + "a)"}');
    expect(jsx).toContain('style={{ fill: "url(#" + uid + "a)" }}');
    expect(jsx).not.toContain("lg-x-");
  });

  it("quotes values JSX would misread", () => {
    const tree = parseSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><text font-family="&quot;A{b}&quot;">x</text></svg>`);
    expect(toJsx(tree, 0)).toContain('fontFamily={"\\"A{b}\\""}');
  });
});
