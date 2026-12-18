import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/r/[name]/route";
import { SITE_URL } from "@/lib/site/install";
import { soundExportName, soundModuleSource } from "./export";
import type { SoundEntry } from "./types";

const present = existsSync(path.join(process.cwd(), "public/sons/data/index.json"));

const get = (name: string, url = `https://design.dahomey.dev/r/${name}`, host?: string) =>
  GET(new Request(url, { headers: host ? { host, "x-forwarded-host": host } : {} }), {
    params: Promise.resolve({ name }),
  });

describe.skipIf(!present)("per-sound registry route", () => {
  it("serves a sound item from the data on disk", async () => {
    const response = await get("sound-click-001.json");
    expect(response.status).toBe(200);
    const item = await response.json();
    expect(item.name).toBe("sound-click-001");
    expect(item.registryDependencies).toEqual([`${SITE_URL}/r/use-sound.json`]);
    expect(item.files[0].target).toBe("@components/dahomey/sound/sounds/click-001.ts");
    const content: string = item.files[0].content;
    expect(content).toMatch(/export const click001Sound: SoundAsset = \{/);
    expect(content).toMatch(/src: "data:audio\/mpeg;base64,[A-Za-z0-9+/]+=*"/);
    expect(content).toMatch(/Kenney/);
    expect(content).toMatch(/CC0/);
    expect(item.meta.license).toBe("CC0-1.0");
  });

  it("a forged Host header does not change the output", async () => {
    const honest = await (await get("sound-click-001.json")).text();
    const forged = await (await get("sound-click-001.json", "https://evil.example/r/sound-click-001.json", "evil.example")).text();
    expect(forged).toBe(honest);
    expect(forged).not.toContain("evil.example");
  });

  it("refuses path traversal, unknown names, reserved names and wow sounds with a 404", async () => {
    for (const name of [
      "sound-../index.json",
      "sound-..%2F..%2Findex.json",
      "sound-click-001.json/../x",
      "sound-CLICK-001.json",
      "sound-click--001.json",
      "sound-.json",
      "sound-index.json",
      "sound-report.json",
      "sound-button.json",
      "sound-provider.json",
      "sound-orc-male-yes-01.json",
      "sound-bell-toll-alliance.json",
      "sound-click-001.mp3",
    ]) {
      expect((await get(name)).status, name).toBe(404);
    }
  });
});

describe("sound module source", () => {
  const entry: SoundEntry = { slug: "click-001", title: "Click */ alert(1) /*", desc: "", cat: 0, pack: 0, file: "click_001.ogg", ms: 80, bytes: 3, peaks: "", en: "", fr: "" };
  const index = {
    packs: [{ id: "interface-sounds", name: "Interface Sounds", url: "https://kenney.nl/assets/interface-sounds", license: "CC0-1.0", count: 1 }],
    source: { name: "soundcn", url: "https://soundcn.xyz", repo: "https://github.com/kapishdima/soundcn", commit: "x", license: "MIT", copyright: "" },
  };

  it("keeps the header comment closed whatever the metadata says", () => {
    const code = soundModuleSource(index, entry, new Uint8Array([0xff, 0xfb, 0x90]));
    const header = code.slice(code.indexOf("/*"), code.indexOf("*/") + 2);
    expect(code.indexOf("*/")).toBe(code.lastIndexOf("*/"));
    expect(header).not.toMatch(/alert\(1\)\s*\/\*/);
  });

  it("makes valid export names", () => {
    expect(soundExportName("click-001")).toBe("click001Sound");
    expect(soundExportName("voiceover-pack-female-game-over")).toBe("voiceoverPackFemaleGameOverSound");
    expect(soundExportName("8-bit")).toBe("sound8BitSound");
  });
});
