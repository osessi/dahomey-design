import { describe, expect, it } from "vitest";
import {
  escapeHtml,
  formatValue,
  moveItem,
  parsePath,
  readPath,
  renderTemplate,
  safeHref,
  templatePaths,
  testCondition,
  toPlainText,
  toSafeHtml,
  type DocNode,
} from "../editor-core";

const p = (...content: DocNode[]): DocNode => ({ type: "paragraph", content });
const t = (text: string): DocNode => ({ type: "text", text });
const v = (path: string): DocNode => ({ type: "templateVariable", attrs: { path } });
const doc = (...content: DocNode[]): DocNode => ({ type: "doc", content });
const text = (d: DocNode) => toPlainText(d);

describe("paths", () => {
  it("accepts keys, indexes and loop specials", () => {
    expect(parsePath("client.name")).toEqual(["client", "name"]);
    expect(parsePath("lines.0.label")).toEqual(["lines", "0", "label"]);
    expect(parsePath("@number")).toEqual(["@number"]);
  });

  it("refuses prototype keys, expressions and over-long paths", () => {
    for (const bad of ["__proto__", "a.__proto__.b", "constructor.name", "a.prototype", "a[0]", "a + b", "x()", "", "a..b", "a.b.c.d.e.f.g.h.i"]) expect(parsePath(bad), bad).toBeNull();
  });

  it("reads own properties only", () => {
    const data = { client: { name: "Awa" }, list: [{ a: 1 }] };
    expect(readPath(data, "client.name")).toBe("Awa");
    expect(readPath(data, "list.0.a")).toBe(1);
    expect(readPath(data, "client.toString")).toBeUndefined();
    expect(readPath(data, "client.__proto__")).toBeUndefined();
    expect(readPath(data, "missing.deep")).toBeUndefined();
  });
});

describe("values and conditions", () => {
  it("prints text, numbers, booleans and lists, never objects", () => {
    expect(formatValue("x")).toBe("x");
    expect(formatValue(1234.5, "fr")).toMatch(/1\s?234,5/);
    expect(formatValue(true, "fr")).toBe("oui");
    expect(formatValue(["a", "", "b"])).toBe("a, b");
    expect(formatValue({ a: 1 })).toBeUndefined();
    expect(formatValue(null)).toBeUndefined();
  });

  it("tests each operator by rule", () => {
    expect(testCondition({ path: "x", op: "filled" }, "a")).toBe(true);
    expect(testCondition({ path: "x", op: "filled" }, "")).toBe(false);
    expect(testCondition({ path: "x", op: "empty" }, [])).toBe(true);
    expect(testCondition({ path: "x", op: "equals", value: "Entreprise" }, "entreprise")).toBe(true);
    expect(testCondition({ path: "x", op: "equals", value: "Élève" }, "eleve")).toBe(true);
    expect(testCondition({ path: "x", op: "notEquals", value: "a" }, "b")).toBe(true);
    expect(testCondition({ path: "x", op: "equals", value: "10" }, 10)).toBe(true);
    expect(testCondition({ path: "x", op: "contains", value: "or" }, "Cotonou, Porto-Novo")).toBe(true);
    expect(testCondition({ path: "x", op: "contains", value: "b" }, ["a", "b"])).toBe(true);
    expect(testCondition({ path: "x", op: "gt", value: "30" }, 45)).toBe(true);
    expect(testCondition({ path: "x", op: "lt", value: "3,5" }, "2")).toBe(true);
    expect(testCondition({ path: "x", op: "gt", value: "x" }, 4)).toBe(false);
  });
});

describe("renderTemplate", () => {
  const data = { client: { name: "Awa", company: "" }, lines: [{ label: "Atelier" }, { label: "Maquettes" }], total: 4380 };

  it("fills variables in chips and in written {{ }} text", () => {
    const r = renderTemplate(doc(p(t("Bonjour "), v("client.name"), t(", total {{ total }} €."))), data);
    expect(text(r.doc)).toBe("Bonjour Awa, total 4 380 €.".replace(" 380", " 380"));
    expect(r.missing).toEqual([]);
  });

  it("keeps or drops conditional blocks", () => {
    const tpl = doc(
      { type: "conditionalBlock", attrs: { path: "client.company", op: "filled" }, content: [p(t("Société"))] },
      { type: "conditionalBlock", attrs: { path: "client.name", op: "equals", value: "awa" }, content: [p(t("Bonjour Awa"))] },
    );
    expect(text(renderTemplate(tpl, data).doc)).toBe("Bonjour Awa");
  });

  it("drops a condition whose path or operator is not valid", () => {
    const tpl = doc({ type: "conditionalBlock", attrs: { path: "constructor", op: "filled" }, content: [p(t("x"))] }, { type: "conditionalBlock", attrs: { path: "client.name", op: "eval" }, content: [p(t("y"))] }, p(t("z")));
    expect(text(renderTemplate(tpl, data).doc)).toBe("z");
  });

  it("repeats loops with the item, its number and outer fields", () => {
    const tpl = doc({ type: "loopBlock", attrs: { path: "lines", alias: "line" }, content: [p(v("@number"), t(". "), v("line.label"), t(" pour "), v("client.name"))] });
    expect(text(renderTemplate(tpl, data).doc)).toBe("1. Atelier pour Awa\n2. Maquettes pour Awa");
  });

  it("nests loops, the inner frame winning", () => {
    const tpl = doc({
      type: "loopBlock",
      attrs: { path: "groups", alias: "g" },
      content: [{ type: "loopBlock", attrs: { path: "g.items", alias: "i" }, content: [p(v("g.name"), t(":"), v("i"), t("#"), v("@number"))] }],
    });
    const r = renderTemplate(tpl, { groups: [{ name: "A", items: ["x", "y"] }, { name: "B", items: ["z"] }] });
    expect(text(r.doc)).toBe("A:x#1\nA:y#2\nB:z#1");
  });

  it("bounds loop items, nesting depth and size, and says so", () => {
    const many = { list: Array.from({ length: 50 }, (_, i) => i) };
    const loop = doc({ type: "loopBlock", attrs: { path: "list", alias: "n" }, content: [p(v("n"))] });
    const r1 = renderTemplate(loop, many, { maxLoopItems: 10 });
    expect(r1.doc.content).toHaveLength(10);
    expect(r1.truncated).toBe(true);

    let deep: DocNode = p(t("fond"));
    for (let i = 0; i < 20; i++) deep = { type: "conditionalBlock", attrs: { path: "ok", op: "filled" }, content: [deep] };
    const r2 = renderTemplate(doc(deep), { ok: true }, { maxDepth: 4 });
    expect(text(r2.doc)).not.toContain("fond");
    expect(r2.truncated).toBe(true);

    const r3 = renderTemplate(loop, { list: Array.from({ length: 5000 }, (_, i) => i) }, { maxLoopItems: 5000, maxNodes: 300 });
    expect(r3.truncated).toBe(true);
    expect(JSON.stringify(r3.doc).length).toBeLessThan(40000);
  });

  it("stops three nested loops of maxLoop items at maxNodes, counting every pass", () => {
    const list = Array.from({ length: 200 }, () => ({ items: Array.from({ length: 200 }, () => ({ items: Array.from({ length: 200 }, () => 1) })) }));
    const loop = (path: string, alias: string, inner: DocNode): DocNode => ({ type: "loopBlock", attrs: { path, alias }, content: [inner] });
    // Empty-ish inner content: a text-free paragraph would otherwise cost little per pass.
    const tpl = doc(loop("a", "x", loop("x.items", "y", loop("y.items", "z", { type: "conditionalBlock", attrs: { path: "nope", op: "filled" }, content: [p(t("."))] }))));
    let walked = 0;
    const r = renderTemplate(tpl, { a: list }, { maxLoopItems: 200, maxNodes: 1000 });
    walked = JSON.stringify(r.doc).length;
    expect(r.truncated).toBe(true);
    expect(walked).toBeLessThan(5000);
    const started = performance.now();
    renderTemplate(tpl, { a: list }, { maxLoopItems: 200, maxNodes: 1000 });
    expect(performance.now() - started).toBeLessThan(200);
  });

  it("refuses loop and condition blocks without content", () => {
    const r = renderTemplate(doc({ type: "loopBlock", attrs: { path: "a", alias: "x" }, content: [] }, { type: "conditionalBlock", attrs: { path: "ok", op: "filled" } }, p(t("z"))), { a: [1, 2, 3], ok: true });
    expect(r.doc.content).toEqual([p(t("z"))]);
  });

  it("survives a self-referencing list without running away", () => {
    const a: unknown[] = [];
    a.push({ items: a });
    const tpl = doc({ type: "loopBlock", attrs: { path: "a", alias: "x" }, content: [{ type: "loopBlock", attrs: { path: "x.items", alias: "x" }, content: [p(t("."))] }] });
    const r = renderTemplate(tpl, { a }, { maxDepth: 6 });
    expect(r.doc.type).toBe("doc");
  });

  it("flags missing values: marked chip, empty or raw", () => {
    const tpl = doc(p(t("A "), v("nope"), t(" B")));
    const mark = renderTemplate(tpl, {});
    expect(mark.missing).toEqual(["nope"]);
    expect(mark.doc.content![0].content![1]).toMatchObject({ type: "templateVariable", attrs: { path: "nope", missing: true } });
    expect(text(renderTemplate(tpl, {}, { missing: "empty" }).doc)).toBe("A  B");
    expect(text(renderTemplate(tpl, {}, { missing: "raw" }).doc)).toBe("A {{nope}} B");
  });

  it("never runs code from the data or the template", () => {
    const evil = { name: "<img src=x onerror=alert(1)>", fn: () => "ran" };
    const r = renderTemplate(doc(p(v("name"), v("fn"), t("{{constructor.constructor}}"))), evil, { missing: "empty" });
    expect(text(r.doc)).toBe("<img src=x onerror=alert(1)>");
    expect(toSafeHtml(r.doc)).toBe("<p>&lt;img src=x onerror=alert(1)&gt;</p>");
  });

  it("keeps the document valid when everything is dropped", () => {
    const r = renderTemplate(doc({ type: "conditionalBlock", attrs: { path: "x", op: "filled" }, content: [p(t("x"))] }), {});
    expect(r.doc).toEqual({ type: "doc", content: [{ type: "paragraph" }] });
  });

  it("lists the paths a template reads", () => {
    const tpl = doc(p(v("a.b"), t("{{ c }}")), { type: "loopBlock", attrs: { path: "list", alias: "i" }, content: [p(v("i.x"))] });
    expect(templatePaths(tpl)).toEqual(["a.b", "c", "list", "i.x"]);
  });
});

describe("toSafeHtml", () => {
  it("escapes text and attributes", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });

  it("keeps only safe links", () => {
    const link = (href: string) => toSafeHtml(p({ type: "text", text: "go", marks: [{ type: "link", attrs: { href } }] }));
    expect(link("https://dahomey.dev/a?b=1&c=2")).toBe('<p><a href="https://dahomey.dev/a?b=1&amp;c=2" rel="noopener noreferrer nofollow">go</a></p>');
    for (const bad of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "java\tscript:alert(1)", " javascript:x", "data:text/html,<b>", "vbscript:x", "//evil.example"]) expect(link(bad), bad).toBe("<p>go</p>");
    expect(safeHref("mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(safeHref("/docs")).toBe("/docs");
  });

  it("serialises blocks, marks, tables and page breaks from an allow-list", () => {
    const html = toSafeHtml(
      doc(
        { type: "heading", attrs: { level: 9 }, content: [t("T")] },
        p({ type: "text", text: "b", marks: [{ type: "bold" }, { type: "italic" }] }),
        { type: "bulletList", content: [{ type: "listItem", content: [p(t("li"))] }] },
        { type: "table", content: [{ type: "tableRow", content: [{ type: "tableHeader", attrs: { colspan: 2 }, content: [p(t("h"))] }] }] },
        { type: "codeBlock", attrs: { language: "js\"><script>" }, content: [t("<x>")] },
        { type: "pageBreak" },
        { type: "script", content: [t("alert(1)")] },
        { type: "mention", attrs: { id: "1", label: "<b>Awa</b>" } },
      ),
    );
    expect(html).toBe(
      '<h6>T</h6><p><em><strong>b</strong></em></p><ul><li><p>li</p></li></ul><table><tbody><tr><th colspan="2"><p>h</p></th></tr></tbody></table><pre><code class="language-jsscript">&lt;x&gt;</code></pre><div data-page-break="" style="break-after:page"></div>alert(1)<span data-mention="">@&lt;b&gt;Awa&lt;/b&gt;</span>',
    );
  });
});

describe("moveItem", () => {
  it("moves within bounds", () => {
    expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveItem(["a", "b", "c"], 2, -5)).toEqual(["c", "a", "b"]);
    expect(moveItem(["a"], 4, 0)).toEqual(["a"]);
  });
});
