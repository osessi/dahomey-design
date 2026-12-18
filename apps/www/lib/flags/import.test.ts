import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { flagId, framed, unmasked } from "../../../../scripts/flags/build.mjs";
import { CIRCLE_EXTRA, COMMONS, FLAG_ICONS_EXTRA, LEFT_OUT } from "../../../../scripts/flags/catalogue.mjs";
import commons from "../../../../scripts/flags/commons.json";

const circleFlags = path.join(process.cwd(), "../../node_modules/circle-flags/flags");

describe("flag import", () => {
  it("frames a drawing of another proportion: cropped, or whole for pennants", () => {
    const flag = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 500"><path d="M0 0h750v500H0z"/></svg>`;
    expect(framed(flag, 640, 480, "slice")).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><svg width="640" height="480" viewBox="0 0 750 500" preserveAspectRatio="xMidYMid slice"><path d="M0 0h750v500H0z"/></svg></svg>',
    );
    expect(framed(flag, 512, 512, "meet")).toContain('preserveAspectRatio="xMidYMid meet"');
  });

  it("takes a circle-flags drawing off its mask", () => {
    const circle = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><mask id="a"><circle cx="256" cy="256" r="256" fill="#fff"/></mask><g mask="url(#a)"><path fill="#0a0" d="M0 0h512v512H0z"/></g></svg>';
    expect(unmasked(circle)).toBe('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#0a0" d="M0 0h512v512H0z"/></svg>');
  });

  it("ids are registry names", () => {
    expect(flagId("other/lgbt")).toBe("lgbt");
    expect(flagId("northern_cyprus")).toBe("northern-cyprus");
  });

  it.skipIf(!existsSync(circleFlags))("every circle-flags name the catalogue uses or leaves out exists", () => {
    for (const key of [...Object.keys(CIRCLE_EXTRA), ...Object.keys(LEFT_OUT)]) {
      expect(existsSync(path.join(circleFlags, `${key}.svg`)), key).toBe(true);
    }
  });

  it("every Commons file is checked: public domain, pinned by SHA-1", () => {
    for (const entry of COMMONS) {
      const meta = (commons as Record<string, { license: string; sha1: string; page: string }>)[entry.id];
      expect(meta, entry.id).toBeDefined();
      expect(meta.license).toBe("Public domain");
      expect(meta.sha1).toMatch(/^[0-9a-f]{40}$/);
    }
    expect(Object.keys(FLAG_ICONS_EXTRA)).toContain("gb-wls");
  });
});
