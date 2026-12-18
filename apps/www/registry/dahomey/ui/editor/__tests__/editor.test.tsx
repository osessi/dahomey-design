// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import * as z from "zod";
import type { Editor } from "@tiptap/core";
import type { DocNode } from "../editor-core";
import { PresentationMode } from "../presentation-mode";
import { filterItems, RichEditor, slashCommands } from "../rich-editor";
import { createSlide, setIn, SlideEditor, slideTitle } from "../slide-editor";
import { getLayout, layoutDefaults, layoutJsonSchema, SLIDE_LAYOUTS, SlideContent, slideIssues } from "../slide-layouts";
import { TemplateEditor } from "../template-editor";

const AXE = { rules: { region: { enabled: false } } };
const violations = async (el: Element) => (await axe(el, AXE)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  // ProseMirror measures the caret; jsdom has no layout.
  const rect = () => ({ x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON() {} }) as DOMRect;
  Range.prototype.getBoundingClientRect ??= rect;
  Range.prototype.getClientRects ??= (() => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] })) as never;
  document.elementFromPoint ??= () => null;
});

afterEach(cleanup);

const DOC: DocNode = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Notes" }] },
    { type: "paragraph", content: [{ type: "text", text: "Bonjour " }, { type: "mention", attrs: { id: "a", label: "Awa" } }] },
  ],
};

/* ----------------------------------------------------------- rich editor */

describe("RichEditor", () => {
  it("renders the document in a named multiline textbox, without violations", async () => {
    let editor: Editor | null = null;
    const { container } = render(<RichEditor defaultValue={DOC} onEditor={(e) => (editor = e)} showCount />);
    const box = await screen.findByRole("textbox", { name: "Éditeur de texte" });
    expect(box.getAttribute("aria-multiline")).toBe("true");
    expect(box.querySelector("h1")?.textContent).toBe("Notes");
    expect(box.querySelector(".dh-mention")?.textContent).toBe("@Awa");
    await waitFor(() => expect(editor).not.toBeNull());
    expect(await screen.findByText("3 mots")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("runs slash commands and reports changes as JSON", async () => {
    let editor: Editor | null = null;
    const onChange = vi.fn();
    render(<RichEditor defaultValue={{ type: "doc", content: [{ type: "paragraph" }] }} onValueChange={onChange} onEditor={(e) => (editor = e)} />);
    await waitFor(() => expect(editor).not.toBeNull());
    const table = slashCommands("fr").find((c) => c.id === "table")!;
    act(() => {
      editor!.commands.insertContent("/tab");
      const end = editor!.state.selection.from;
      table.run(editor!, { from: end - 4, to: end });
    });
    const json = onChange.mock.calls.at(-1)![0] as DocNode;
    const t = json.content!.find((n) => n.type === "table")!;
    expect(t.content).toHaveLength(3);
    expect(t.content![0].content![0].type).toBe("tableHeader");
    expect(JSON.stringify(json)).not.toContain("/tab");
  });

  it("never renders a javascript: link, from stored JSON or a command", async () => {
    let editor: Editor | null = null;
    const stored: DocNode = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "lien", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }, { type: "text", text: " autre" }] }] };
    const { container } = render(<RichEditor defaultValue={stored} onEditor={(e) => (editor = e)} />);
    await waitFor(() => expect(editor).not.toBeNull());
    expect(container.querySelector("a")?.getAttribute("href")).toBe("");
    let applied = true;
    act(() => {
      applied = editor!.chain().setTextSelection({ from: 6, to: 11 }).setLink({ href: "JaVaScRiPt:alert(1)" }).run();
    });
    expect(applied).toBe(false);
    act(() => {
      editor!.chain().setTextSelection({ from: 6, to: 11 }).setLink({ href: "https://dahomey.dev" }).run();
    });
    expect(container.querySelector('a[href="https://dahomey.dev"]')?.textContent?.trim()).toBe("autre");
  });

  it("filters suggestions accent-insensitively, prefix first", () => {
    const items = slashCommands("fr");
    expect(filterItems(items, "tit").map((i) => i.id)).toEqual(["h1", "h2", "h3"]);
    expect(filterItems(items, "numero").map((i) => i.id)).toEqual(["ordered"]);
    expect(filterItems(items, "SÉPAR").map((i) => i.id)).toEqual(["divider"]);
    expect(filterItems(items, "zzz")).toEqual([]);
  });
});

/* ------------------------------------------------------- template editor */

const FIELDS = [
  { path: "client.name", label: "Nom", group: "Client" },
  { path: "client.company", label: "Société", group: "Client" },
];
const COLLECTIONS = [{ path: "lines", label: "Lignes", alias: "line", fields: [{ key: "label", label: "Libellé" }] }];
const TEMPLATE: DocNode = {
  type: "doc",
  content: [
    { type: "paragraph", content: [{ type: "text", text: "Bonjour " }, { type: "templateVariable", attrs: { path: "client.name" } }] },
    { type: "conditionalBlock", attrs: { path: "client.company", op: "filled", value: "" }, content: [{ type: "paragraph", content: [{ type: "text", text: "Pour la société" }] }] },
    { type: "loopBlock", attrs: { path: "lines", alias: "line" }, content: [{ type: "paragraph", content: [{ type: "templateVariable", attrs: { path: "line.label" } }] }] },
    { type: "pageBreak" },
    { type: "paragraph", content: [{ type: "templateVariable", attrs: { path: "sender" } }] },
  ],
};

describe("TemplateEditor", () => {
  it("shows chips, block headers with named controls, and a page break", async () => {
    const { container } = render(<TemplateEditor defaultValue={TEMPLATE} fields={FIELDS} collections={COLLECTIONS} data={{}} />);
    await screen.findByRole("textbox", { name: "Modèle de document" });
    await waitFor(() => expect(container.querySelector('[data-variable="client.name"]')?.textContent).toContain("Nom"));
    expect((screen.getByRole("combobox", { name: "Champ testé" }) as HTMLSelectElement).value).toBe("client.company");
    expect((screen.getByRole("combobox", { name: "Opérateur" }) as HTMLSelectElement).value).toBe("filled");
    expect((screen.getByRole("combobox", { name: "Liste répétée" }) as HTMLSelectElement).value).toBe("lines");
    expect(container.querySelector('[data-variable="line.label"]')?.textContent).toContain("Libellé");
    expect(screen.getAllByText("Saut de page").length).toBeGreaterThan(0);
    expect(await violations(container)).toEqual([]);
  });

  it("previews with the data, dropping false conditions and flagging missing fields", async () => {
    const { container } = render(
      <TemplateEditor defaultValue={TEMPLATE} fields={FIELDS} collections={COLLECTIONS} data={{ client: { name: "Awa", company: "" }, lines: [{ label: "Atelier" }, { label: "Maquettes" }] }} defaultMode="preview" />,
    );
    const preview = await screen.findByRole("textbox", { name: "Aperçu du document" });
    await waitFor(() => expect(preview.textContent).toContain("Bonjour Awa"));
    expect(preview.textContent).not.toContain("Pour la société");
    expect(preview.textContent).toContain("Atelier");
    expect(preview.textContent).toContain("Maquettes");
    expect(screen.getByText("1 champ sans valeur")).toBeTruthy();
    expect(container.querySelector('[data-variable="sender"]')).toBeTruthy();
  });

  it("switches mode with the radio group", async () => {
    render(<TemplateEditor defaultValue={TEMPLATE} fields={FIELDS} collections={COLLECTIONS} data={{ client: { name: "Awa" }, lines: [] }} />);
    fireEvent.click(screen.getByRole("radio", { name: "Aperçu" }));
    expect(await screen.findByRole("textbox", { name: "Aperçu du document" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Aperçu" }).getAttribute("aria-checked")).toBe("true");
  });
});

/* ---------------------------------------------------------------- slides */

describe("slide layouts", () => {
  it("each layout's defaults are a valid slide, with described fields", () => {
    expect(SLIDE_LAYOUTS).toHaveLength(9);
    for (const l of SLIDE_LAYOUTS) {
      const data = layoutDefaults(l.id);
      expect(l.schema.safeParse(data).success, l.id).toBe(true);
      const json = layoutJsonSchema(l.id) as { properties: Record<string, { description?: string }> };
      for (const [k, s] of Object.entries(json.properties)) expect(s.description, `${l.id}.${k}`).toBeTruthy();
    }
  });

  it("reports issues by field path", () => {
    const slide = createSlide("bullets");
    const long = setIn(slide.data, ["points", 1, "title"], "x".repeat(80)) as Record<string, unknown>;
    expect(slideIssues({ ...slide, data: long })).toEqual({ "points.1.title": "max 40" });
    expect(slideIssues(slide)).toEqual({});
  });

  it("draws text only, marking every field", () => {
    for (const l of SLIDE_LAYOUTS) {
      const { container } = render(<SlideContent slide={createSlide(l.id)} index={1} total={9} />);
      expect(container.querySelector("img, script, iframe"), l.id).toBeNull();
      expect(container.querySelectorAll("[data-field]").length, l.id).toBeGreaterThan(2);
      cleanup();
    }
  });

  it("knows each layout by id and keeps zod schemas", () => {
    expect(getLayout("quote")?.schema).toBeInstanceOf(z.ZodObject);
    expect(getLayout("nope")).toBeUndefined();
  });
});

describe("SlideEditor", () => {
  it("lists slides, edits a field from the generated form and counts its limit", async () => {
    const onChange = vi.fn();
    function Harness() {
      const [slides, setSlides] = React.useState(() => [createSlide("cover"), createSlide("bullets")]);
      return (
        <SlideEditor
          slides={slides}
          onSlidesChange={(s) => {
            setSlides(s);
            onChange(s);
          }}
        />
      );
    }
    const { container } = render(<Harness />);
    const thumbs = screen.getAllByRole("button", { name: /^Diapositive \d/ });
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0].getAttribute("aria-current")).toBe("true");
    const title = screen.getByLabelText("Titre");
    fireEvent.change(title, { target: { value: "Revue trimestrielle" } });
    expect(onChange.mock.calls.at(-1)![0][0].data.title).toBe("Revue trimestrielle");
    expect(screen.getByRole("button", { name: "Diapositive 1 : Revue trimestrielle" })).toBeTruthy();
    fireEvent.change(title, { target: { value: "x".repeat(90) } });
    expect(title.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("80 caractères au plus")).toBeTruthy();
    expect(await violations(container)).toEqual([]);
  });

  it("opens a slide with Enter, duplicates and deletes it", () => {
    render(<SlideEditor defaultSlides={[createSlide("cover"), createSlide("quote")]} />);
    const second = screen.getAllByRole("button", { name: /^Diapositive 2/ })[0];
    fireEvent.keyDown(second, { key: "Enter" });
    expect(second.getAttribute("aria-current")).toBe("true");
    expect(screen.getByLabelText("Citation")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Dupliquer" }));
    expect(screen.getAllByRole("button", { name: /^Diapositive \d/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(screen.getAllByRole("button", { name: /^Diapositive \d/ })).toHaveLength(2);
  });

  it("adds array items up to the schema's maximum", () => {
    render(<SlideEditor defaultSlides={[createSlide("metrics")]} />);
    const add = screen.getAllByRole("button", { name: "Ajouter" }).find((b) => b.closest("fieldset"))!;
    fireEvent.click(add);
    expect((add as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByRole("button", { name: /^Retirer/ })).toHaveLength(4);
  });

  it("names a slide by its title", () => {
    expect(slideTitle(createSlide("quote"))).toMatch(/perfection/);
    expect(slideTitle({ id: "x", layout: "cover", data: { title: " " } })).toBe("Couverture");
  });
});

/* ----------------------------------------------------- presentation mode */

describe("PresentationMode", () => {
  const slides = ["Un", "Deux", "Trois"];
  function Harness({ onClose }: { onClose?: () => void }) {
    const [open, setOpen] = React.useState(false);
    const [index, setIndex] = React.useState(0);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Présenter
        </button>
        <p data-testid="index">{index}</p>
        <PresentationMode
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) onClose?.();
          }}
          count={slides.length}
          index={index}
          onIndexChange={setIndex}
          titles={slides}
          renderSlide={(i) => <h2>{slides[i]}</h2>}
          fullscreen={false}
        />
      </>
    );
  }

  it("opens as a focused modal, moves with the keyboard and announces each slide", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Présenter" });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Présentation" });
    expect(document.activeElement).toBe(dialog);
    expect(screen.getByRole("heading", { name: "Un" })).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByRole("heading", { name: "Deux" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Diapositive 2 sur 3 : Deux");
    fireEvent.keyDown(dialog, { key: " " });
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByTestId("index").textContent).toBe("2");
    expect((screen.getByRole("button", { name: "Diapositive suivante" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(dialog, { key: "Home" });
    expect(screen.getByRole("heading", { name: "Un" })).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "End" });
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByRole("heading", { name: "Deux" })).toBeTruthy();
    expect(await violations(dialog)).toEqual([]);
  });

  it("leaves on Escape, giving focus back", () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const trigger = screen.getByRole("button", { name: "Présenter" });
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });

  it("skips the slide animation under prefers-reduced-motion", () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
    try {
      render(<Harness />);
      fireEvent.click(screen.getByRole("button", { name: "Présenter" }));
      const stage = screen.getByRole("heading", { name: "Un" }).parentElement!;
      expect(stage.className).not.toMatch(/dh-pres-/);
    } finally {
      window.matchMedia = original;
    }
  });

  it("keeps Tab inside the dialog", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Présenter" }));
    const dialog = screen.getByRole("dialog");
    const close = screen.getByRole("button", { name: /Quitter la présentation/ });
    close.focus();
    fireEvent.keyDown(close, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
