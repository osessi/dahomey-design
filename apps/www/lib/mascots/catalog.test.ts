import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registryMascots from "../../registry-mascots.json";
import { MASCOT_MATERIALS, MASCOT_MOODS } from "@/registry/dahomey/ui/mascot/types";
import { fragmentSource } from "@/registry/dahomey/ui/mascot/shader";
import { ENGINE_ITEM, MASCOTS, MOOD_LABELS, MATERIAL_LABELS, itemName, usageSnippet } from "./catalog";

describe("mascot catalogue", () => {
  it("has at least 8 original characters plus Munch, with distinct slugs and names", () => {
    expect(MASCOTS.length).toBeGreaterThanOrEqual(9);
    expect(new Set(MASCOTS.map((m) => m.slug)).size).toBe(MASCOTS.length);
    expect(new Set(MASCOTS.map((m) => m.name)).size).toBe(MASCOTS.length);
    expect(MASCOTS.filter((m) => m.slug !== "munch").length).toBeGreaterThanOrEqual(8);
  });

  it("labels every mood and material in French, with at least 8 moods and 3 materials of our own", () => {
    expect(MASCOT_MOODS.length).toBeGreaterThanOrEqual(8);
    for (const mood of ["happy", "thinking", "sleepy", "surprised", "love", "sad", "excited", "waving"]) expect(MASCOT_MOODS).toContain(mood);
    for (const mood of MASCOT_MOODS) expect(MOOD_LABELS[mood]).toBeTruthy();
    expect(MASCOT_MATERIALS.filter((m) => m !== "plush").length).toBeGreaterThanOrEqual(3);
    for (const m of MASCOT_MATERIALS) expect(MATERIAL_LABELS[m]).toBeTruthy();
  });

  it("composes a complete fragment shader for every character and material", () => {
    for (const c of MASCOTS)
      for (const m of MASCOT_MATERIALS) {
        const src = fragmentSource(c, m);
        expect(src.startsWith("#version 300 es")).toBe(true);
        expect(src).toContain("float sdChar(vec3 p)");
        expect(src).toContain("vec4 charPaint(vec3 p)");
        expect(src).toContain("void main()");
        expect(src).toContain(`#define MAT_${m === "plush" ? "PLUSH" : m.toUpperCase()} 1`);
      }
  });

  it("writes a usage snippet that imports the engine and the character", () => {
    const kpo = MASCOTS[0]!;
    const code = usageSnippet(kpo, { material: "ceramic", mood: "waving", color: "var(--primary)" });
    expect(code).toContain('import { Mascot } from "@/components/dahomey/mascot/mascot";');
    expect(code).toContain('import kpo from "@/components/dahomey/mascot/characters/kpo";');
    expect(code).toContain('material="ceramic"');
    expect(code).toContain('mood="waving"');
    expect(code).toContain('color="var(--primary)"');
    expect(usageSnippet(kpo, { material: kpo.material, mood: "idle", color: null })).not.toContain("material=");
  });
});

describe("mascot registry", () => {
  const items = registryMascots.items;
  it("ships the engine, then one item per character that depends on it by absolute URL", () => {
    expect(items[0]!.name).toBe(ENGINE_ITEM);
    expect(items.slice(1).map((i) => i.name)).toEqual(MASCOTS.map((m) => itemName(m.slug)));
    for (const item of items.slice(1)) expect(item.registryDependencies).toEqual([`${registryMascots.homepage}/r/${ENGINE_ITEM}.json`]);
  });

  it("points at files that exist, installed under components/dahomey/mascot", () => {
    for (const item of items)
      for (const file of item.files) {
        expect(readFileSync(join(__dirname, "../..", file.path), "utf8").length).toBeGreaterThan(0);
        expect(file.target.startsWith("@components/dahomey/mascot/")).toBe(true);
      }
  });

  it("keeps the MIT notice in every file taken from the Hairline starter", () => {
    for (const f of ["noise.ts", "shader.ts", "motion.ts", "characters/munch.ts"]) {
      const text = readFileSync(join(__dirname, "../../registry/dahomey/ui/mascot", f), "utf8");
      expect(text).toMatch(/MIT License/);
      expect(text).toMatch(/hairlineui\.com\/mascots/);
    }
  });
});
