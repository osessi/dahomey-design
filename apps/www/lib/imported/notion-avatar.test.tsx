// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { NOTION_AVATAR_PARTS, NotionAvatar, notionAvatarConfig, notionAvatarMarkup, notionAvatarSvg } from "@/registry/dahomey/dicebear/notion-avatar/notion-avatar";
import { NotionAvatarHair } from "@/registry/dahomey/dicebear/notion-avatar/notion-avatar-hair";
import { NotionAvatarMaker } from "@/registry/dahomey/dicebear/notion-avatar/notion-avatar-maker";
import meta from "./dicebear/meta.json";

/** Pieces per kind in Notion Avatar Maker (README « Styles », festival = 5 Christmas + 5 Halloween). */
const PIECES = { face: 16, nose: 14, mouth: 20, eyes: 14, eyebrows: 16, glasses: 14, hair: 58, accessories: 14, details: 13, beard: 16, festival: 10 };

describe("Notion Avatar (Avatars › Style Notion)", () => {
  it("ships every original piece, an empty « none » first for the optional parts", () => {
    for (const [kind, n] of Object.entries(PIECES)) {
      const parts = NOTION_AVATAR_PARTS[kind as keyof typeof PIECES];
      expect(parts.filter(Boolean).length, kind).toBe(n);
      if (parts.length > n) expect(parts[0], kind).toBe("");
    }
  });

  it("the pieces are clean markup: no script, handler, external reference or gradient", () => {
    for (const parts of Object.values(NOTION_AVATAR_PARTS))
      for (const part of parts) expect(part).not.toMatch(/<script|\son\w+=|href="(?!#)|url\((?!#)|gradient|<foreignObject/i);
  });

  it("a seed always gives the same avatar, as the app does: no beard, details, accessories or feast piece", () => {
    const a = notionAvatarConfig("Afi");
    expect(notionAvatarConfig("Afi")).toEqual(a);
    expect(notionAvatarConfig("Kossi")).not.toEqual(a);
    expect([a.beard, a.details, a.accessories, a.festival]).toEqual([0, 0, 0, 0]);
  });

  it("stacks the parts with the app's white outline, under the filter id it is given, mirrored on demand", () => {
    const m = notionAvatarMarkup(notionAvatarConfig("Afi"), { filterId: "abc", flip: true });
    expect(m).toContain('<filter id="abc"');
    expect(m).toContain('filter="url(#abc)"');
    expect(m).toContain('transform="scale(-1,1) translate(-1080, 0)"');
    expect(notionAvatarSvg({ hair: 999 })).toContain("<svg"); // out-of-range index: falls back, never throws
  });

  it("two avatars on a page get their own filter ids; a hostile colour is ignored", async () => {
    const { container } = render(
      <>
        <NotionAvatar seed="Afi" label="Afi" />
        <NotionAvatar seed="Afi" background={'red;background:url(x)'} />
      </>,
    );
    const ids = [...container.querySelectorAll("filter")].map((f) => f.id);
    expect(new Set(ids).size).toBe(2);
    expect(container.innerHTML).not.toContain("url(x)");
    expect((await axe(container)).violations).toEqual([]);
  });

  it("the maker changes the avatar when a piece is picked, and passes axe", async () => {
    const changes: unknown[] = [];
    const { getByRole, container } = render(<NotionAvatarMaker seed="Afi" size={200} onChange={(c) => changes.push(c)} />);
    fireEvent.click(getByRole("button", { name: "Lunettes" }));
    fireEvent.click(getByRole("button", { name: "Lunettes 3" }));
    expect(changes).toHaveLength(1);
    expect((changes[0] as { glasses: number }).glasses).toBe(3);
    expect((await axe(container)).violations).toEqual([]);
  });

  it("a part's gallery shows four pieces on a card, every piece on its page", () => {
    expect(renderToStaticMarkup(<NotionAvatarHair size={112} />).match(/<filter /g)).toHaveLength(4);
    expect(renderToStaticMarkup(<NotionAvatarHair size={240} />).match(/<filter /g)).toHaveLength(PIECES.hair);
  });

  it("joins the « Style Notion » category with its own names and licence", () => {
    const items = meta.items.filter((i) => i.slug.startsWith("notion-avatar"));
    expect(items).toHaveLength(13);
    for (const i of items) expect([i.category, i.name, i.credit]).toEqual(["notion", i.slug, "Notion Avatar Maker"]);
    for (const i of meta.items.filter((m) => !m.slug.startsWith("notion-avatar"))) expect(i.credit).toBe("DiceBear");
    const registry = JSON.parse(readFileSync(path.join(process.cwd(), "registry-dicebear.json"), "utf8")) as { items: { name: string; meta: { licence: string } }[] };
    for (const i of registry.items.filter((r) => r.name.startsWith("notion-avatar"))) {
      expect(i.meta.licence).toContain("CC0 1.0");
      expect(i.meta.licence).not.toMatch(/DiceBear|Körner/);
    }
    expect(meta.credits?.map((c) => c.name)).toEqual(["DiceBear", "Notion Avatar Maker"]);
  });
});
