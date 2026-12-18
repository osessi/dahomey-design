import { describe, expect, it } from "vitest";
import { inlineText, markdownToText, parseInline, parseMarkdown } from "../markdown";

describe("markdown", () => {
  it("reads blocks: headings, lists, quotes, rules, fences, paragraphs", () => {
    const blocks = parseMarkdown("## Titre\n\nUn **texte** suivi\nsur deux lignes.\n\n- un\n- deux\n\n3. trois\n4. quatre\n\n> cité\n\n---\n\n```ts\nconst a = 1;\n```");
    expect(blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "list", "list", "quote", "rule", "code"]);
    expect(blocks[1]).toEqual({
      type: "paragraph",
      children: [{ type: "text", text: "Un " }, { type: "strong", children: [{ type: "text", text: "texte" }] }, { type: "text", text: " suivi sur deux lignes." }],
    });
    expect(blocks[3]).toMatchObject({ ordered: true, start: 3 });
    expect(blocks[6]).toEqual({ type: "code", lang: "ts", text: "const a = 1;", closed: true });
  });

  it("reads inline code, emphasis, safe links and citations", () => {
    expect(parseInline("a `b` *c* [d](https://x.org) [2] [e](javascript:void) snake_case")).toEqual([
      { type: "text", text: "a " },
      { type: "code", text: "b" },
      { type: "text", text: " " },
      { type: "em", children: [{ type: "text", text: "c" }] },
      { type: "text", text: " " },
      { type: "link", href: "https://x.org/", children: [{ type: "text", text: "d" }] },
      { type: "text", text: " " },
      { type: "cite", index: 2 },
      { type: "text", text: " " },
      { type: "text", text: "e" },
      { type: "text", text: " snake_case" },
    ]);
  });

  it("while streaming, open markers run to the end and half markers are held back", () => {
    const s = { streaming: true };
    expect(parseInline("Un **gra", s)).toEqual([{ type: "text", text: "Un " }, { type: "strong", children: [{ type: "text", text: "gra" }] }]);
    expect(parseInline("Un `co", s)).toEqual([{ type: "text", text: "Un " }, { type: "code", text: "co" }]);
    expect(parseInline("Un *", s)).toEqual([{ type: "text", text: "Un " }]);
    expect(parseInline("Voir [", s)).toEqual([{ type: "text", text: "Voir " }]);
    expect(parseInline("Voir [la do", s)).toEqual([{ type: "text", text: "Voir la do" }]);
    expect(parseInline("Voir [la doc](https://ex", s)).toEqual([{ type: "text", text: "Voir la doc" }]);
    expect(parseInline("Source [1]", s)).toEqual([{ type: "text", text: "Source " }, { type: "cite", index: 1 }]);
    const open = parseMarkdown("Texte\n\n```js\nlet a", s);
    expect(open[1]).toEqual({ type: "code", lang: "js", text: "let a", closed: false });
  });

  it("a streamed answer only grows: each prefix renders as a prefix of the final text", () => {
    const answer = "Le **royaume du Dahomey** [1] a duré de *1600* à `1894`.\n\n- Abomey\n- Ouidah";
    let previous = "";
    for (let n = 1; n <= answer.length; n++) {
      const text = parseMarkdown(answer.slice(0, n), { streaming: true })
        .map((b) => (b.type === "paragraph" ? inlineText(b.children) : b.type === "list" ? b.items.map(inlineText).join("|") : ""))
        .join("¶");
      const prevWords = previous.split(/[\s¶|]+/).slice(0, -1).join(" ");
      expect(text.split(/[\s¶|]+/).join(" ").startsWith(prevWords)).toBe(true);
      previous = text;
    }
  });

  it("turns an answer into plain text for copying", () => {
    expect(markdownToText("# Plan\n\n- **un**\n- deux\n\n```\nx\n```")).toBe("Plan\n\n• un\n• deux\n\nx");
  });
});
