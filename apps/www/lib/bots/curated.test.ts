import { describe, expect, it } from "vitest";
import { BOT3D_ACCESSORIES_FOR, BOT3D_EYES_FOR, BOT3D_KINDS } from "@/registry/dahomey/ui/bot-3d/motion";
import { BOT_COMBINATIONS, CURATED_BOTS, designFromSeed } from "./curated";
import { usageSnippet } from "./export";

const key = (d: (typeof CURATED_BOTS)[number]["design"]) => `${d.kind}|${d.eyes}|${d.accessory}|${d.tone}|${d.light}`;

describe("curated bots", () => {
  it("keeps the 24 names, each with its own design, three per body", () => {
    expect(CURATED_BOTS).toHaveLength(24);
    expect(new Set(CURATED_BOTS.map((b) => b.seed)).size).toBe(24);
    expect(new Set(CURATED_BOTS.map((b) => key(b.design))).size).toBe(24);
    for (const kind of BOT3D_KINDS) expect(CURATED_BOTS.filter((b) => b.design.kind === kind)).toHaveLength(3);
  });

  it("only gives each body eyes and accessories it offers", () => {
    for (const { design: d } of CURATED_BOTS) {
      expect(BOT3D_EYES_FOR[d.kind]).toContain(d.eyes);
      expect(BOT3D_ACCESSORIES_FOR[d.kind]).toContain(d.accessory);
    }
  });

  it("never lights a bot in its own body colour", () => {
    for (const b of CURATED_BOTS) expect(b.design.light).not.toBe(b.design.tone);
  });
});

describe("designFromSeed", () => {
  it("gives the same design for the same seed, and varied ones across seeds", () => {
    expect(designFromSeed("support@acme.io")).toEqual(designFromSeed("support@acme.io"));
    const designs = new Set(Array.from({ length: 200 }, (_, i) => key(designFromSeed(`bot-${i}`))));
    expect(designs.size).toBeGreaterThan(100);
    for (let i = 0; i < 200; i++) {
      const d = designFromSeed(`s${i}`);
      expect(d.light).not.toBe(d.tone);
      expect(Math.abs(d.variant)).toBeLessThanOrEqual(1);
    }
  });

  it("draws every body, with eyes and accessories that fit it", () => {
    const kinds = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const d = designFromSeed(`k${i}`);
      kinds.add(d.kind);
      expect(BOT3D_EYES_FOR[d.kind]).toContain(d.eyes);
      expect(BOT3D_ACCESSORIES_FOR[d.kind]).toContain(d.accessory);
    }
    expect([...kinds].sort()).toEqual([...BOT3D_KINDS].sort());
  });

  it("counts the real number of designs", () => {
    // orb, cube, drone: 4 eyes × 3 accessories; blob 3 × 2; android 5 × 3; capsule 5 × 3; monitor 5 × 3; kinetic 3 × 1. Nine colour pairs.
    expect(BOT_COMBINATIONS).toBe((3 * 12 + 6 + 15 + 15 + 15 + 3) * 9);
  });
});

describe("usageSnippet", () => {
  it("writes every prop the bot needs, theme tokens by default", () => {
    const code = usageSnippet("Codeur", CURATED_BOTS[5]!.design, { state: "speaking", color: null, accent: null });
    expect(code).toContain('import { Bot3D } from "@/components/dahomey/bot-3d/bot-3d";');
    expect(code).toContain('<Bot3D kind="cube" eyes="visor" accessory="antenna" color="var(--brand-2)" accent="var(--primary)" state="speaking" size={160} label="Codeur" />');
  });

  it("keeps names with quotes as JS strings and custom colours as typed", () => {
    const code = usageSnippet('say "hi"', CURATED_BOTS[0]!.design, { state: "idle", color: "#123456", accent: null });
    expect(code).toContain(`label={${JSON.stringify('say "hi"')}}`);
    expect(code).toContain('color="#123456"');
  });
});
