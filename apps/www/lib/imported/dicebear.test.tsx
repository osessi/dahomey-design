// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { DicebearAvatar, isSafeCssColor, renderDicebear } from "@/registry/dahomey/dicebear/avatar";
import { NotionistsAvatar } from "@/registry/dahomey/dicebear/notionists";
import { OpenPeepsAvatar } from "@/registry/dahomey/dicebear/open-peeps";
import { PixelArtAvatar } from "@/registry/dahomey/dicebear/pixel-art";
import { VoxelArtAvatar } from "@/registry/dahomey/dicebear/voxel-art";
import lorelei from "@/registry/dahomey/dicebear/styles/lorelei";
import notionists from "@/registry/dahomey/dicebear/styles/notionists";
import meta from "./dicebear/meta.json";

const PAYLOADS = ['"><script>alert(1)</script>', '100" onload="alert(1)', "<img src=x onerror=alert(1)>", "javascript:alert(1)", "red;background:url(x)"];
// A live tag, an event attribute, or a payload inside a style attribute; escaped text in aria-label is harmless.
const unsafe = (html: string) => /<script|<img|\son\w+\s*=\s*["']|href=["']javascript:|style="[^"]*url\(/i.test(html);

describe("DiceBear avatars", () => {
  it("ships only CC0 artwork: every style definition declares CC0 1.0", () => {
    const dir = path.join(process.cwd(), "registry/dahomey/dicebear/styles");
    const registry = JSON.parse(readFileSync(path.join(process.cwd(), "registry-dicebear.json"), "utf8")) as { items: { files: { path: string }[] }[] };
    const shipped = registry.items.flatMap((i) => i.files.map((f) => f.path)).filter((p) => p.includes("/styles/"));
    // One definition per DiceBear style (the Notion Avatar items of the page bring their own parts).
    expect(shipped.length).toBe(meta.items.filter((i) => !i.slug.startsWith("notion-avatar")).length);
    for (const file of shipped) {
      const code = readFileSync(path.join(process.cwd(), file), "utf8");
      expect(code, file).toContain('\\"license\\":{\\"name\\":\\"CC0 1.0\\"');
      expect(path.dirname(path.join(process.cwd(), file))).toBe(dir);
    }
  });

  it("draws the same face for the same seed, and a different one for another seed", () => {
    const a = renderDicebear({ definition: notionists, seed: "Afi" }, "x");
    expect(a).toMatch(/^<svg width="100%" height="100%" /);
    expect(renderDicebear({ definition: notionists, seed: "Afi" }, "x")).toBe(a);
    expect(renderDicebear({ definition: notionists, seed: "Kossi" }, "x")).not.toBe(a);
  });

  it("puts the theme colours in place: CSS variables in a style attribute, no placeholder left", () => {
    const svg = renderDicebear({ definition: lorelei, seed: "Mawu", colors: { background: ["var(--brand-2)"] } }, "x");
    expect(svg).toContain('style="fill:var(--brand-2)"');
    expect(svg).not.toMatch(/#0d0a[0-9a-f]{2}/);
  });

  it("the styles' wrappers follow the theme by default", () => {
    const html = renderToStaticMarkup(<OpenPeepsAvatar seed="Sêssi" />);
    expect(html).toMatch(/fill:color-mix\(in oklab, var\(--(primary|brand-2|brand-3)\) 34%, white\)/);
    expect(html).toMatch(/fill:var\(--(primary|brand-2|brand-3)\)/);
    expect(renderToStaticMarkup(<PixelArtAvatar seed="Hounsa" />)).toContain("border-radius:22%");
  });

  it("two avatars of one seed on a page do not share ids", () => {
    const { container } = render(
      <>
        <NotionistsAvatar seed="Afi" />
        <NotionistsAvatar seed="Afi" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
    for (const use of container.querySelectorAll("[clip-path]")) {
      const ref = use.getAttribute("clip-path")!.match(/url\(#(.+)\)/)![1];
      expect(container.querySelector(`[id="${ref}"]`)).not.toBeNull();
    }
  });

  it("the animated option turns DiceBear's own animation on, behind prefers-reduced-motion", () => {
    const still = renderToStaticMarkup(<VoxelArtAvatar seed="Ayaba" />);
    const moving = renderToStaticMarkup(<VoxelArtAvatar seed="Ayaba" animated />);
    expect(still).not.toContain("@keyframes");
    expect(moving).toContain("@keyframes");
    expect(moving).toContain("@media (prefers-reduced-motion: no-preference)");
  });

  it("nothing a caller passes reaches the markup unchecked", () => {
    for (const p of PAYLOADS) {
      expect(isSafeCssColor(p), p).toBe(false);
      const html = renderToStaticMarkup(
        <DicebearAvatar definition={notionists} seed={p} size={p as unknown as number} label={p} colors={{ background: [p], [p]: [p] }} options={{ [p]: p, hairVariant: p }} />,
      );
      expect(unsafe(html), p).toBe(false);
      expect(html).toContain("width:64px");
    }
    for (const ok of ["#c4521a", "var(--primary)", "color-mix(in oklab, var(--primary) 34%, white)", "oklch(0.7 0.1 250)"]) expect(isSafeCssColor(ok), ok).toBe(true);
  });

  it("is labelled when given a name, decorative otherwise, and has no axe violations", async () => {
    const { container, getByRole } = render(
      <div>
        <NotionistsAvatar seed="Afi" label="Afi" />
        <NotionistsAvatar seed="Kossi" />
      </div>,
    );
    expect(getByRole("img", { name: "Afi" })).toBeTruthy();
    expect(container.querySelectorAll('div > span[aria-hidden="true"]').length).toBe(1);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("the catalogue lists each style once, by sub-category, with real counts", () => {
    expect(meta.items.map((i) => i.slug).filter((s) => !s.startsWith("notion-avatar")).sort()).toEqual(["lorelei", "notionists", "notionists-neutral", "open-peeps", "pixel-art", "voxel-art", "voxel-bot"]);
    for (const c of meta.categories) expect(c.count).toBe(meta.items.filter((i) => i.category === c.id).length);
    expect(meta.categories.map((c) => c.label)).toEqual(["Style Notion", "Dessinés", "Voxels", "Pixel"]);
  });
});
