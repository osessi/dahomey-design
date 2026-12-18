import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import registry from "../../../registry.json";

const source = readFileSync(new URL("./silver.css", import.meta.url), "utf8");

type CssTree = { [key: string]: string | CssTree };

/** Parses plain CSS into the nested object shape of a registry item's `css` field. */
function toCssTree(css: string): CssTree {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  function block(): CssTree {
    const out: CssTree = {};
    let buffer = "";
    while (i < text.length) {
      const ch = text[i++];
      if (ch === "{") {
        out[buffer.trim().replace(/\s+/g, " ")] = block();
        buffer = "";
      } else if (ch === ";" || ch === "}") {
        const decl = buffer.trim();
        if (decl.includes(":")) {
          const colon = decl.indexOf(":");
          out[decl.slice(0, colon).trim()] = decl.slice(colon + 1).trim().replace(/\s+/g, " ");
        }
        buffer = "";
        if (ch === "}") return out;
      } else {
        buffer += ch;
      }
    }
    return out;
  }
  return block();
}

describe("silver hairline", () => {
  it("animates a registered --dahomey-angle on the dahomey-silver class", () => {
    const tree = toCssTree(source);
    expect(tree["@property --dahomey-angle"]).toMatchObject({ syntax: '"<angle>"', inherits: "false" });
    const keyframes = Object.entries(tree).find(([k]) => k.startsWith("@keyframes"))?.[1] as CssTree;
    expect(JSON.stringify(keyframes)).toContain("--dahomey-angle");
    const layer = tree["@layer components"] as CssTree;
    const ring = layer[".dahomey-silver::after"] as CssTree;
    expect(ring.animation).toMatch(/dahomey-silver-spin/);
    expect(ring.background).toMatch(/conic-gradient\(from var\(--dahomey-angle\)/);
  });

  it("declares Tailwind's layer order before anything else", () => {
    const first = source.replace(/\/\*[\s\S]*?\*\//g, "").trim().split("\n")[0];
    expect(first).toBe("@layer theme, base, components, utilities;");
  });

  it("freezes under prefers-reduced-motion", () => {
    const layer = toCssTree(source)["@layer components"] as CssTree;
    const reduced = layer["@media (prefers-reduced-motion: reduce)"] as CssTree;
    expect((reduced[".dahomey-silver::after"] as CssTree).animation).toBe("none");
  });

  it("ships as a file with every registry item that uses it, and Button imports it", () => {
    const file = "registry/dahomey/lib/silver.css";
    for (const name of ["silver", "button"]) {
      const item = registry.items.find((i) => i.name === name);
      expect(item?.files.map((f) => f.path)).toContain(file);
    }
    const button = readFileSync(new URL("../ui/button.tsx", import.meta.url), "utf8");
    expect(button).toContain('import "@/registry/dahomey/lib/silver.css"');
  });
});
