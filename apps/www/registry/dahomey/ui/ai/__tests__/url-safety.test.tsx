// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createStreamParser, safeUrl, type Citation } from "../ai-core";
import { parseInline } from "../markdown";
import { CitationChip } from "../markdown-view";
import { SourceList } from "../chat-thread";

const HOSTILE = [
  "javascript:alert(1)",
  "JavaScript:alert(1)",
  "JAVASCRIPT:alert(1)",
  "  javascript:alert(1)",
  "\tjavascript:alert(1)",
  "java\nscript:alert(1)",
  "java\tscript:alert(1)",
  "\u0000javascript:alert(1)",
  "javascript&#58;alert(1)",
  "javascript&colon;alert(1)",
  "&#106;avascript:alert(1)",
  "&#x6A;avascript:alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "DATA:text/html;base64,PHNjcmlwdD4=",
  "vbscript:msgbox(1)",
  "VbScript:msgbox(1)",
  "//evil.example/x",
  "\\\\evil.example/x",
  "/relative/path",
  "https:evil.example",
  "https:///evil",
  "file:///etc/passwd",
  "ftp://example.org",
  "mailto:a@b.c",
  "",
];

describe("safeUrl", () => {
  it.each(HOSTILE)("refuses %j", (url) => {
    expect(safeUrl(url)).toBeNull();
  });

  it("keeps absolute http(s) addresses, any case, trimmed and normalised", () => {
    expect(safeUrl("https://fr.wikipedia.org/wiki/Royaume_du_Dahomey")).toBe("https://fr.wikipedia.org/wiki/Royaume_du_Dahomey");
    expect(safeUrl("  HTTPS://Example.org  ")).toBe("https://example.org/");
    expect(safeUrl("http://example.org/a?b=1#c")).toBe("http://example.org/a?b=1#c");
    expect(safeUrl(42)).toBeNull();
  });
});

const wire = (citation: object) => `data: ${JSON.stringify({ type: "citation", citation })}\n`;

describe("citations from a stream", () => {
  it("strip a hostile address at parse time but keep the number and title", () => {
    const parser = createStreamParser();
    const events = [...HOSTILE.slice(0, 6), "data:text/html,x", "//evil.example"].flatMap((url, i) => parser.push(wire({ index: i + 1, title: `T${i}`, url })));
    expect(events).toHaveLength(8);
    for (const e of events) expect(e.type === "citation" && e.citation.url).toBe("");
  });

  it("keep a safe address", () => {
    const [e] = createStreamParser().push(wire({ index: 1, title: "MDN", url: "https://developer.mozilla.org/fr/" }));
    expect(e).toEqual({ type: "citation", citation: { index: 1, title: "MDN", url: "https://developer.mozilla.org/fr/" } });
  });
});

describe("rendering citations", () => {
  const bad: Citation[] = HOSTILE.map((url, i) => ({ index: i + 1, title: `Source ${i}`, url }));

  it("CitationChip renders a plain chip, not a link, for any unsafe address", () => {
    for (const c of bad) {
      const { container, unmount } = render(<CitationChip index={c.index} citation={c} />);
      expect(container.querySelector("a")).toBeNull();
      expect(container.textContent).toBe(String(c.index));
      unmount();
    }
  });

  it("SourceList renders unsafe sources as plain rows and safe ones as links", () => {
    const { container } = render(<SourceList citations={[...bad, { index: 99, title: "Sûr", url: "https://example.org/ok" }]} />);
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("https://example.org/ok");
    for (const a of container.querySelectorAll("[href]")) expect(a.getAttribute("href")).toMatch(/^https:\/\//);
    expect(screen.getAllByRole("listitem")).toHaveLength(bad.length + 1);
  });

  it("Markdown links follow the same rule", () => {
    for (const url of ["javascript:alert(1)", "data:text/html,x", "vbscript:x", "//evil.example", "JavaScript:x"])
      expect(parseInline(`[x](${url})`).some((n) => n.type === "link")).toBe(false);
    expect(parseInline("[x](mailto:a@b.c)")).toEqual([{ type: "link", href: "mailto:a@b.c", children: [{ type: "text", text: "x" }] }]);
  });
});
