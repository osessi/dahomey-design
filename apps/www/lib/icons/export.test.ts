import { describe, expect, it } from "vitest";
import type { IconData } from "@/lib/icon-engine";
import { commentText, iconInstallCommand, iconModuleSource, iconReact, iconRegistryItem, iconSvg, pascalCase } from "./export";
import { SITE_URL } from "@/lib/site/install";
import type { IconSetInfo } from "./types";

const data: IconData = { b: ["M5 12H19", "M12 5L19 12L12 19"] };
const set: IconSetInfo = {
  id: "lucide",
  name: "Lucide",
  license: "ISC",
  copyright: "Copyright (c) 2026 Lucide Icons and Contributors",
  url: "https://github.com/lucide-icons/lucide",
  licenseUrl: "/licenses/icons/lucide.txt",
  version: null,
  pkg: "@iconify-json/lucide@1.2.163",
  count: 1,
  brands: 0,
  duplicates: 0,
  unsupported: 0,
};
const icon = { id: "lucide-arrow-right", name: "arrow-right", set };

/** A set whose metadata tries to close the comment and run code. */
const hostile: IconSetInfo = {
  ...set,
  name: "Evil */ alert(1); /*",
  copyright: "x\n*/ process.exit(1) //",
  url: "https://example.com/*/--><script>",
};

const FORBIDDEN = ["*/", "/*", "--", "-->", "<", ">"];
const clean = (text: string) => FORBIDDEN.every((f) => !text.includes(f));

describe("commentText", () => {
  it("cannot rebuild a comment terminator by removing a character", () => {
    for (const input of ["a *</ x", "a -<- b", "*<>/", "--!>", "-<-<-", "*/*/", "*<*</</", "- - -", "-\u0000-", "*\u2028/"]) {
      expect(clean(commentText(input)), JSON.stringify(input)).toBe(true);
    }
    expect(commentText("a *</ x")).toBe("a / x");
    expect(commentText("a -<- b")).toBe("a - - b");
  });

  it("is idempotent", () => {
    for (const input of ["a -- b", "x *</ y", "Copyright (c) 2026 Lucide Icons and Contributors", "https://github.com/a/b"]) {
      expect(commentText(commentText(input))).toBe(commentText(input));
    }
  });

  it("keeps licence notices readable", () => {
    expect(commentText("Copyright (c) 2020-2026 Paweł Kuna")).toBe("Copyright (c) 2020-2026 Paweł Kuna");
    expect(commentText("https://github.com/lucide-icons/lucide")).toBe("https://github.com/lucide-icons/lucide");
  });

  it("never outputs */, /*, --, --> or angle brackets on random input", () => {
    const alphabet = ["*", "/", "-", "<", ">", "!", " ", "a", "\n", "\t", "\u2028", "©", "\"", "'"];
    let seed = 42;
    const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let n = 0; n < 5000; n++) {
      let input = "";
      for (let k = 0, len = 1 + Math.floor(random() * 24); k < len; k++) input += alphabet[Math.floor(random() * alphabet.length)];
      const out = commentText(input);
      expect(clean(out), JSON.stringify(input)).toBe(true);
      expect(commentText(out)).toBe(out);
    }
  });
});

describe("icon exports", () => {
  it("names components in PascalCase", () => {
    expect(pascalCase("lucide-arrow-right")).toBe("LucideArrowRight");
    expect(pascalCase("tabler-123")).toBe("Tabler123");
    expect(pascalCase("a.b*/c")).toBe("Abc");
  });

  it("SVG and React copies carry the set and its licence", () => {
    expect(iconSvg(icon, data, {})).toMatch(/^<!-- Arrow right, Lucide \(ISC\), Copyright \(c\) 2026 Lucide/);
    const react = iconReact(icon, data, { variant: "duotone" });
    expect(react).toContain("export function ArrowRightIcon(props: SVGProps<SVGSVGElement>)");
    expect(react).toContain("{...props}");
  });

  it("the registry item points at the fixed site, never at an origin it is not given", () => {
    const item = iconRegistryItem(icon, data);
    expect(item.registryDependencies).toEqual([`${SITE_URL}/r/icon.json`]);
    expect(iconInstallCommand("lucide-arrow-right")).toBe("pnpm dlx shadcn@latest add @dahomey/icon-lucide-arrow-right");
    expect(iconInstallCommand("lucide-arrow-right", { url: true })).toBe(
      `pnpm dlx shadcn@latest add ${SITE_URL}/r/icon-lucide-arrow-right.json`,
    );
    expect(item.files[0].target).toBe("@components/dahomey/icons/lucide-arrow-right.tsx");
    expect(() => iconRegistryItem({ ...icon, id: "../x" }, data)).toThrow();
  });

  it("copied JSX keeps odd attribute values as expressions", async () => {
    const { iconReact: react } = await import("./export");
    const out = react(icon, { b: ['M1 1"L2 2'] } as unknown as IconData, {});
    expect(out).toContain('d={"M1 1\\"L2 2"}');
    expect(react(icon, data, {})).toContain('d="M5 12H19"');
  });

  it("metadata containing */ stays inside the comment", () => {
    expect(commentText("a */ b /* c\nd --> e")).toBe("a / b / c d - e");
    const source = iconModuleSource({ ...icon, set: hostile }, data);
    // One block comment, closed once, right before the export.
    expect(source.match(/\*\//g)).toHaveLength(1);
    expect(source.indexOf("*/")).toBe(source.indexOf("export const") - 3);
    expect(source.startsWith('"use client";')).toBe(true);
    expect(source).not.toMatch(/\n\*\//);
    const svg = iconSvg({ ...icon, set: hostile }, data, {});
    expect(svg.match(/-->/g)).toHaveLength(1);
    expect(svg).not.toContain("<script>");
    const react = iconReact({ ...icon, set: hostile }, data, {});
    expect(react.split("\n")[0]).toMatch(/^\/\/ [^\n]*$/);
    expect(react.split("\n")[1]).toBe('import type { SVGProps } from "react";');
  });
});
