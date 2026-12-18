import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { faHash, signFromString } from "../lib/fa";
import { AvatarDu, avatarTone } from "./avatar-du";
import { FA_CSS, FaSign, faSignToSvg, resolveFaSign } from "./fa-sign";
import { FaLoader } from "./fa-loader";

const html = (node: React.ReactNode) => renderToStaticMarkup(<>{node}</>);

describe("FaSign", () => {
  it("draws 8 marks of two bars each, single marks folded onto one bar", () => {
    const out = html(<FaSign sign={[1, 2, 1, 2, 1, 2, 1, 2]} />);
    expect(out.match(/data-mark=/g)).toHaveLength(8);
    expect(out.match(/<rect/g)).toHaveLength(16);
    expect(out.match(/data-mark="1"/g)).toHaveLength(4);
    expect(out.match(/data-mark="2"/g)).toHaveLength(4);
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain('fill="currentColor"');
  });

  it("accepts an index and a colour", () => {
    const out = html(<FaSign sign={255} color="red" />);
    expect(out.match(/data-mark="2"/g)).toHaveLength(8);
    expect(out).toContain("color:red");
  });

  it("can be labelled as an image", () => {
    const out = html(<FaSign sign={0} label="Sign 1 of 256" />);
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="Sign 1 of 256"');
  });
});

describe("FaLoader", () => {
  it('exposes role="status" with an accessible label', () => {
    const out = html(<FaLoader />);
    expect(out).toContain('role="status"');
    expect(out).toContain('aria-label="Loading"');
    expect(html(<FaLoader label="Sending" />)).toContain('aria-label="Sending"');
  });

  it("supports three sizes", () => {
    const widths = (["sm", "md", "lg"] as const).map((size) =>
      Number(html(<FaLoader size={size} />).match(/width="([\d.]+)"/)?.[1]),
    );
    expect(widths[0]).toBeLessThan(widths[1]);
    expect(widths[1]).toBeLessThan(widths[2]);
  });

  it("animates only through rules that prefers-reduced-motion switches off", () => {
    const out = html(<FaLoader />);
    expect(out).toContain("dh-fa-run");
    // Marks carry their place in the lighting sequence.
    expect(out).toContain("--dh-fa-k:7");
    // No inline animation or transition the media query could not override.
    expect(out).not.toMatch(/style="[^"]*(animation|transition)/);
    const reduced = FA_CSS.slice(FA_CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/\.dh-fa-run \.dh-fa-mark\{[^}]*animation:none/);
    expect(reduced).toMatch(/\.dh-fa-bar\{[^}]*transition:none/);
  });
});

describe("AvatarDu", () => {
  it("draws the sign derived from the seed", () => {
    const sign = signFromString("Sêssi");
    const out = html(<AvatarDu seed="Sêssi" />);
    const marks = [...out.matchAll(/data-mark="(\d)"/g)].map((m) => Number(m[1]));
    expect(marks).toEqual(sign);
  });

  it("has an accessible name, defaulting to the seed", () => {
    expect(html(<AvatarDu seed="Afi" />)).toMatch(/role="img"[^>]*aria-label="Afi"|aria-label="Afi"[^>]*role="img"/);
    expect(html(<AvatarDu seed="u_42" alt="Kossi" />)).toContain('aria-label="Kossi"');
    expect(html(<AvatarDu seed="u_42" alt="" />)).toContain('aria-hidden="true"');
  });

  it("picks its colour deterministically among the three brand colours", () => {
    const tones = new Set<string>();
    for (let i = 0; i < 60; i++) tones.add(avatarTone(`name-${i}`));
    expect([...tones].sort()).toEqual(["brand-2", "brand-3", "primary"]);
    expect(avatarTone("osessi")).toBe(avatarTone("osessi"));
    expect(avatarTone("osessi")).toBe(["primary", "brand-2", "brand-3"][(faHash("osessi") >>> 8) % 3]);
  });

  it("is a rounded square, not a circle", () => {
    const out = html(<AvatarDu seed="Yao" />);
    expect(out).toContain("border-radius:8px");
    expect(out).not.toContain("rounded-full");
  });

  it("shows initials when asked", () => {
    expect(html(<AvatarDu seed="Mawuli Agbo" initials />)).toContain(">MA<");
    expect(html(<AvatarDu seed="x" initials="OK" />)).toContain(">OK<");
    expect(html(<AvatarDu seed="Mawuli Agbo" initials />)).not.toContain("<rect");
  });
});

describe("FaSign by pattern and by name", () => {
  const marksOf = (out: string) => [...out.matchAll(/data-mark="(\d)"/g)].map((m) => Number(m[1]));

  it("draws a pattern", () => {
    expect(marksOf(html(<FaSign pattern="2222 1111" />))).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(marksOf(html(<FaSign pattern="II I I II | I II II I" />))).toEqual([2, 1, 1, 2, 1, 2, 2, 1]);
  });

  it("draws a sign by its Fon name, right column first", () => {
    expect(marksOf(html(<FaSign name="Gbe-Yeku" />))).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(marksOf(html(<FaSign name="Gbe-Medji" />))).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
  });

  it("needs one of sign, pattern or name", () => {
    expect(resolveFaSign({ sign: 3, name: "Gbe-Medji" })).toEqual([1, 1, 1, 1, 1, 1, 2, 2]);
    expect(() => resolveFaSign({})).toThrow(TypeError);
  });

  it("exports a standalone SVG: one bar per single mark, two per double", () => {
    const svg = faSignToSvg([2, 2, 2, 2, 1, 1, 1, 1], { color: "#c4521a", title: "Gbe-Yeku" });
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 14"')).toBe(true);
    expect(svg).toContain("<title>Gbe-Yeku</title>");
    expect(svg.match(/<rect /g)).toHaveLength(12);
    expect(svg).not.toContain("transform");
    expect(faSignToSvg([1, 1, 1, 1, 1, 1, 1, 1], { background: "#000", padding: 2 })).toContain('<rect width="27" height="18" fill="#000"/>');
  });
});
