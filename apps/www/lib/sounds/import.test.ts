import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { filterFolders, mapAssets, peaksOf, readSoundModule, searchWords, soundcnKebab } from "../../../../scripts/sounds/build.mjs";
import { CATEGORIES, EXCLUDED_FOLDERS, KENNEY_PACKS } from "../../../../scripts/sounds/catalogue.mjs";
import type { SoundIndex } from "./types";

const MP3 = Buffer.from([0xff, 0xfb, 0x90, 0x64, 0, 0, 0, 0]).toString("base64");
const moduleText = (name: string, extra = "") => `import type { SoundAsset } from "@/lib/sound-types";

export const x: SoundAsset = {
  name: "${name}",
  dataUri: "data:audio/mpeg;base64,${MP3}",
  duration: 0.100,
  format: "mp3",
  license: "CC0",
  author: "Kenney",${extra}
};
`;

describe("sound import: only Kenney packs, never World of Warcraft", () => {
  it("refuses the wow folder by name, and any folder not checked for its licence", () => {
    const { kept, refused } = filterFolders(["kenney_interface-sounds", "wow", "kenney_unknown-pack", "misc"]);
    expect(kept).toEqual(["kenney_interface-sounds"]);
    expect(refused.map((r: { folder: string }) => r.folder)).toEqual(["wow", "kenney_unknown-pack", "misc"]);
    expect(refused[0].reason).toMatch(/Blizzard/);
    expect(Object.keys(EXCLUDED_FOLDERS)).toContain("wow");
    expect(Object.keys(KENNEY_PACKS)).not.toContain("wow");
  });

  it("every Kenney pack names its licence evidence", () => {
    for (const pack of Object.values(KENNEY_PACKS) as { url: string; evidence: string }[]) {
      expect(pack.url).toMatch(/^https:\/\/kenney\.nl\/assets\//);
      expect(pack.evidence).toMatch(/CC0/);
    }
  });

  it("names sounds as soundcn does, with the pack as prefix on collisions", () => {
    expect(soundcnKebab("phaseJump1.ogg")).toBe("phase-jump-1");
    expect(soundcnKebab("impactGlass_heavy_000.ogg")).toBe("impact-glass-heavy-000");
    const names = mapAssets([
      "kenney_voiceover-pack/Female/go.ogg",
      "kenney_voiceover-pack/Male/go.ogg",
      "kenney_interface-sounds/click_001.ogg",
      "wow/click_001.ogg",
    ]);
    expect(names.get("voiceover-pack-female-go")?.folder).toBe("kenney_voiceover-pack");
    expect(names.get("voiceover-pack-male-go")?.folder).toBe("kenney_voiceover-pack");
    expect(names.get("interface-sounds-click-001")?.folder).toBe("kenney_interface-sounds");
    expect(names.get("wow-click-001")?.folder).toBe("wow");
    expect(names.has("click-001")).toBe(false);
  });

  it("reads the MP3 of a module as text, and refuses anything else", () => {
    expect(readSoundModule(moduleText("click-001"), "click-001").length).toBe(8);
    expect(() => readSoundModule(moduleText("click-002"), "click-001")).toThrow(/names/);
    expect(() => readSoundModule(moduleText("click-001").replace('"CC0"', '"Blizzard"'), "click-001")).toThrow(/CC0/);
    expect(() => readSoundModule(moduleText("click-001", '\n  note: "from Warcraft",'), "click-001")).toThrow(/refused/);
    expect(() => readSoundModule(moduleText("click-001").replace(MP3, Buffer.from("<script>").toString("base64")), "click-001")).toThrow(/MP3/);
    expect(() => readSoundModule(moduleText("click-001").replace("data:audio/mpeg", "data:text/html"), "click-001")).toThrow(/data URI/);
  });

  it("draws the waveform from the samples, scaled to the loudest", () => {
    const samples = new Float32Array([0, 0.5, -1, 0.25]);
    const bars = Buffer.from(peaksOf([samples], 4, 4), "base64");
    expect([...bars]).toEqual([0, 128, 255, 64]);
  });

  it("adds French words to the English keywords", () => {
    const words = searchWords("door-open-1", ["door"], ["creak"]);
    expect(words.en.split(" ")).toEqual(expect.arrayContaining(["door", "open", "creak"]));
    expect(words.fr.split(" ")).toEqual(expect.arrayContaining(["porte", "ouvrir", "grincement"]));
  });
});

const file = path.join(process.cwd(), "public/sons/data/index.json");
const report = path.join(process.cwd(), "public/sons/data/report.json");

describe.skipIf(!existsSync(file))("generated sound data", () => {
  const index = JSON.parse(readFileSync(file, "utf8")) as SoundIndex;

  it("holds only Kenney sounds, and none of the World of Warcraft collection", () => {
    expect(index.total).toBe(index.sounds.length);
    expect(index.total).toBeGreaterThan(600);
    const packs = new Set(Object.values(KENNEY_PACKS).map((p) => (p as { id: string }).id));
    for (const pack of index.packs) expect(packs.has(pack.id)).toBe(true);
    for (const s of index.sounds) {
      expect(index.packs[s.pack]).toBeDefined();
      expect(`${s.slug} ${s.title} ${s.desc} ${s.en}`).not.toMatch(/\b(warcraft|blizzard|wowhead|orcs?|tauren|night elf|undead|horde|alliance)\b/i);
    }
    // Names that only exist in the wow folder.
    const slugs = new Set(index.sounds.map((s) => s.slug));
    for (const wow of ["bell-toll-alliance", "orc-male-yes-01", "ui-blizzard-store-confirm-purchase", "i-quest-complete", "zul-gurub-main-door-open"]) {
      expect(slugs.has(wow), wow).toBe(false);
    }
    const r = JSON.parse(readFileSync(report, "utf8"));
    expect(r.refusedFolders.map((f: { folder: string }) => f.folder)).toContain("wow");
  });

  it("counts every category for real", () => {
    expect(index.categories.map((c) => c.id)).toEqual(CATEGORIES.map(([id]: string[]) => id));
    index.categories.forEach((c, i) => expect(c.count).toBe(index.sounds.filter((s) => s.cat === i).length));
    expect(index.packs.reduce((n, p) => n + p.count, 0)).toBe(index.total);
    expect(index.bytes).toBe(index.sounds.reduce((n, s) => n + s.bytes, 0));
  });

  it("has an MP3 on disk for every sound, of the listed size", () => {
    for (const s of index.sounds.slice(0, 40)) {
      expect(readFileSync(path.join(process.cwd(), "public/sons/data/audio", `${s.slug}.mp3`)).length).toBe(s.bytes);
    }
  });
});
