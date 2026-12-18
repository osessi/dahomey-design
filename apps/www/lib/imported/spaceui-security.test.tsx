import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Avatar as Generated } from "@/registry/dahomey/spaceui/avatars/react/Avatar";
import { createAvatar } from "@/registry/dahomey/spaceui/moelleux/core/render";
import { isSafeColor, safeSize } from "@/registry/dahomey/spaceui/moelleux/core/svg";
import { Avatar as Moelleux } from "@/registry/dahomey/spaceui/moelleux/react/Avatar";

const PAYLOADS = ['"><script>alert(1)</script>', '100" onload="alert(1)', "<img src=x onerror=alert(1)>", "javascript:alert(1)", "1e3px;background:url(x)"];
// A live tag or event attribute; escaped text inside an attribute value (&quot;…) is harmless.
const unsafe = (html: string) => /<script|<img|\son\w+\s*=\s*["']|href=["']javascript:/i.test(html);

describe("Space UI avatars: nothing a caller passes reaches the markup unchecked", () => {
  it("safeSize keeps numbers and plain lengths, and falls back for anything else", () => {
    expect(safeSize(96, 120)).toBe(96);
    expect(safeSize("4rem", 120)).toBe("4rem");
    expect(safeSize("50%", 120)).toBe("50%");
    expect(safeSize(Number.NaN, 120)).toBe(120);
    expect(safeSize(-4, 120)).toBe(120);
    for (const p of PAYLOADS) expect(safeSize(p, 120)).toBe(120);
  });

  it("isSafeColor accepts hex, rgb, hsl and oklch, and nothing that could escape an attribute", () => {
    for (const ok of ["#fff", "#0d0e0b", "#0d0e0bcc", "rgb(12, 34, 56)", "rgba(12 34 56 / 0.5)", "hsl(210 40% 98%)", "oklch(0.7 0.1 250)"]) expect(isSafeColor(ok), ok).toBe(true);
    for (const bad of [...PAYLOADS, "red", "#ggg", "rgb(1,2,3)\" x=\"y", "url(#a)"]) expect(isSafeColor(bad), bad).toBe(false);
  });

  it("moelleux: a crafted size, seed or style never lands in the SVG", () => {
    for (const p of PAYLOADS) {
      const html = renderToStaticMarkup(<Moelleux size={p} seed={p} frozenAt={0} />);
      expect(unsafe(html), p).toBe(false);
      expect(html).toContain('width="100%"');
      expect(html).toContain("width:120px");
    }
    expect(renderToStaticMarkup(<Moelleux size="4rem" frozenAt={0} />)).toContain("width:4rem");
  });

  it("moelleux: the string API validates the size too", () => {
    for (const p of PAYLOADS) expect(unsafe(createAvatar({ seed: p, size: p as unknown as number })), p).toBe(false);
  });

  it("generated avatars: crafted colours, size, effect and name fall back or are escaped, never thrown", () => {
    for (const p of PAYLOADS) {
      const html = renderToStaticMarkup(
        <Generated name={p} size={p as unknown as number} colors={[p, p, p, p, p] as never} effect={p as never} variant="pebble" />,
      );
      expect(unsafe(html), p).toBe(false);
    }
  });
});
