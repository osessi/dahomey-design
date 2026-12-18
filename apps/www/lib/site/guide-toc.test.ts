import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { guideToc, textOf } from "./guide-toc";

describe("guideToc", () => {
  it("keeps the second-level headings, with their ids and plain text", () => {
    const toc = guideToc([
      { title: "Par un prompt", url: "#prompt", depth: 2 },
      { title: "Cursor", url: "#mcp-cursor", depth: 3 },
      { title: ["Le ", createElement("code", null, "registre")], url: "#registre", depth: 2 },
    ]);
    expect(toc).toEqual([
      { id: "prompt", label: "Par un prompt" },
      { id: "registre", label: "Le registre" },
    ]);
  });

  it("reads nested elements", () => {
    expect(textOf(createElement("span", null, "a", createElement("b", null, "b")))).toBe("ab");
  });
});

