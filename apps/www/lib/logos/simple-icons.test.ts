import { describe, expect, it } from "vitest";
import {
  brandParts,
  contrast,
  createBrandMatcher,
  iconColours,
  iconSvg,
  licenseRefusal,
  readSimpleIconsData,
  simpleIconSlug,
} from "../../../../scripts/logos/simple-icons.mjs";
import { cleanSvg } from "../../../../scripts/shared/svg-clean.mjs";

const FILE = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>GitHub</title><path d="M12 .297c-6.63 0-12 5.373-12 12z"/></svg>\n`;

describe("Simple Icons import", () => {
  it("computes Simple Icons' own file names", () => {
    expect(simpleIconSlug({ title: ".NET" })).toBe("dotnet");
    expect(simpleIconSlug({ title: "C++" })).toBe("cplusplus");
    expect(simpleIconSlug({ title: "Ferrari N.V.", slug: "ferrarinv" })).toBe("ferrarinv");
    expect(simpleIconSlug({ title: "Škoda" })).toBe("skoda");
    expect(simpleIconSlug({ title: "B&R Automation" })).toBe("bandrautomation");
  });

  it("reads the data file as plain records and refuses odd ones", () => {
    expect(readSimpleIconsData(JSON.stringify([{ title: "A", hex: "FFFFFF", source: "https://a" }]))).toHaveLength(1);
    expect(() => readSimpleIconsData("{}")).toThrow();
    expect(() => readSimpleIconsData(JSON.stringify([{ title: "A", hex: "red", source: "x" }]))).toThrow();
    expect(() => readSimpleIconsData(JSON.stringify([{ title: "A", hex: "FFFFFF", source: "x", slug: "../a" }]))).toThrow();
  });

  it("keeps public-domain and permissive icons, leaves out the rest", () => {
    expect(licenseRefusal({})).toBeNull();
    for (const type of ["CC0-1.0", "Unlicense", "MIT", "Apache-2.0", "BSD-3-Clause", "CC-BY-4.0"]) expect(licenseRefusal({ license: { type } }), type).toBeNull();
    for (const type of ["CC-BY-SA-4.0", "CC-BY-NC-4.0", "CC-BY-ND-4.0", "GPL-3.0-only", "AGPL-3.0-or-later", "MPL-2.0", "custom"]) {
      expect(licenseRefusal({ license: { type } }), type).toMatch(/^licence /);
    }
  });

  it("finds brands the collection already has, without confusing parents", () => {
    expect(brandParts("Google Chrome")).toEqual({ whole: "googlechrome", prefix: "google", core: "chrome" });
    const logos = [
      { slug: "chrome", title: "Chrome" },
      { slug: "google-pay", title: "Google Pay" },
      { slug: "discord", title: "Discord" },
      { slug: "discord-js", title: "Discord.js" },
      { slug: "meta", title: "Meta" },
      { slug: "x-formerly-twitter", title: "X (formerly Twitter)" },
      { slug: "dotenv", title: "dotenv" },
    ];
    const match = createBrandMatcher(logos);
    expect(match({ title: "Google Chrome" })?.slug).toBe("chrome");
    expect(match({ title: "Apple Pay" })).toBeNull();
    expect(match({ title: "discord.js" })?.slug).toBe("discord-js");
    expect(match({ title: "Meta AI" })).toBeNull();
    expect(match({ title: "X" })?.slug).toBe("x-formerly-twitter");
    expect(match({ title: ".ENV", aliases: { aka: ["Dotenv"] } })?.slug).toBe("dotenv");
    expect(match({ title: "Brand New" })).toBeNull();
  });

  it("keeps the official colour where it reads, the plain white or black version where it would vanish", () => {
    expect(contrast("000000", "ffffff")).toBeCloseTo(21, 0);
    expect(iconColours("e34f26")).toEqual({ single: "#E34F26" });
    expect(iconColours("181717")).toEqual({ light: "#181717", dark: "#FFFFFF", mono: "dark" });
    expect(iconColours("ffffff")).toEqual({ light: "#000000", dark: "#FFFFFF", mono: "light" });
  });

  it("builds the drawing from the single path only, then the cleaner checks it", () => {
    const svg = iconSvg(FILE, "#181717");
    expect(svg).toBe('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#181717" d="M12 .297c-6.63 0-12 5.373-12 12z"/></svg>');
    expect(cleanSvg(svg!, "lg-github")).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"><path fill="#181717"/);
    // Anything else in the file, or a path that is not path data, is refused.
    expect(iconSvg(FILE.replace("</svg>", '<script>alert(1)</script></svg>'), "#000000")).toBeNull();
    expect(iconSvg(FILE.replace('d="M12', 'onload="x" d="M12'), "#000000")).toBeNull();
    expect(iconSvg(FILE.replace("M12 .297", "url(javascript:x)"), "#000000")).toBeNull();
    expect(() => iconSvg(FILE, 'red" onload="x')).toThrow();
  });
});

describe("Simple Icons curation", () => {
  it("keeps tools in the collection's categories and leaves the rest out, with a reason", async () => {
    const { curationOf, NOT_A_TOOL } = await import("../../../../scripts/logos/simple-icons-curation-index.mjs");
    const { KEEP } = await import("../../../../scripts/logos/simple-icons-curation.mjs");
    const { CATEGORIES } = await import("../../../../scripts/logos/categories.mjs");
    for (const category of Object.keys(KEEP)) expect(Object.keys(CATEGORIES), category).toContain(category);
    expect(curationOf("LLVM", "llvm")).toEqual({ categories: ["compiler"] });
    expect(curationOf("Backstage", "backstage").categories).toContain("devtool");
    expect(curationOf("Backstage", "backstage_casting")).toEqual({ excluded: NOT_A_TOOL });
    expect(curationOf("4chan", "4chan").excluded).toBe("imageboards and controversial platforms");
    expect(curationOf("OnlyFans", "onlyfans").excluded).toBe("adult, dating or mature content");
    expect(curationOf("Air France", "airfrance")).toEqual({ excluded: NOT_A_TOOL });
  });
});
