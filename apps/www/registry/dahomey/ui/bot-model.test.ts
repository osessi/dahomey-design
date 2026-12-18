import { describe, expect, it } from "vitest";
import {
  blinkTiming,
  BOT_COMBINATIONS,
  BOT_PARTS,
  BOT_STATES,
  BOT_STYLES,
  botFromSeed,
  botHash,
  botReact,
  botSvg,
  cssMix,
  drawBot,
  hexMix,
  resolveBot,
  themeColors,
  type BotNode,
  type BotParts,
} from "./bot-model";

const HEX_COLORS = { body: "#c4521a", accent: "#6f60e6", paper: "#0d0e0b", ink: "#f5f6f0" };
const seeds = Array.from({ length: 4000 }, (_, i) => `agent-${i}`);

/** Every attribute value of the tree, flattened. */
function values(nodes: BotNode[]): string[] {
  return nodes.flatMap((node) => [...Object.values(node.attrs).map(String), ...values(node.children ?? [])]);
}
const layer = (nodes: BotNode[], id: string): BotNode | undefined => {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = layer(node.children ?? [], id);
    if (found) return found;
  }
};

describe("determinism", () => {
  it("the same seed always gives the same parts and the same SVG", () => {
    for (const seed of ["Ada", "support@acme.io", "Sêssi", "", "agent-42"]) {
      expect(botFromSeed(seed)).toEqual(botFromSeed(seed));
      expect(botSvg(botFromSeed(seed), HEX_COLORS)).toBe(botSvg(botFromSeed(seed), HEX_COLORS));
      expect(botReact(botFromSeed(seed))).toBe(botReact(botFromSeed(seed)));
      expect(blinkTiming(seed)).toEqual(blinkTiming(seed));
    }
  });

  it("is pinned: a known seed gives a known bot, on every platform", () => {
    expect(botHash("Ada")).toBe(botHash("Ada"));
    expect(botHash("")).toBe(0x811c9dc5);
    // Guards against an accidental change of the hash or the PRNG, which would change every user's bot.
    expect(botFromSeed("Ada")).toMatchInlineSnapshot(`
      {
        "accent": "brand-3",
        "accessory": "cheeks",
        "antenna": "sprout",
        "ears": "none",
        "eyes": "almond",
        "head": "capsule",
        "mouth": "smirk",
        "sign": 51,
        "tone": "brand-2",
      }
    `);
  });

  it("different seeds give different bots", () => {
    const svgs = new Set(seeds.slice(0, 1000).map((s) => botSvg(botFromSeed(s), HEX_COLORS)));
    expect(svgs.size).toBeGreaterThan(990);
  });

  it("parts chosen by hand win over the seed", () => {
    const bot = resolveBot("Ada", { head: "hex", eyes: "almond" });
    expect(bot.head).toBe("hex");
    expect(bot.eyes).toBe("almond");
    expect(bot.mouth).toBe(botFromSeed("Ada").mouth);
  });

  it("the blink is 4 to 6.5 s long and starts at a different phase per seed", () => {
    const timings = seeds.slice(0, 200).map(blinkTiming);
    for (const t of timings) {
      expect(t.period).toBeGreaterThanOrEqual(4);
      expect(t.period).toBeLessThan(6.5);
      expect(t.delay).toBeLessThanOrEqual(0);
    }
    expect(new Set(timings.map((t) => t.delay)).size).toBeGreaterThan(50);
  });
});

describe("parts", () => {
  it("every part has at least 8 variants, for thousands of bots", () => {
    for (const [name, list] of Object.entries(BOT_PARTS)) {
      if (name === "tone" || name === "accent") continue;
      expect(list.length, name).toBeGreaterThanOrEqual(8);
      expect(new Set(list).size, name).toBe(list.length);
    }
    expect(BOT_COMBINATIONS).toBeGreaterThan(1_000_000);
  });

  it("seeds reach every variant of every part", () => {
    const bots = seeds.map(botFromSeed);
    for (const [name, list] of Object.entries(BOT_PARTS)) {
      const seen = new Set(bots.map((b) => b[name as keyof BotParts]));
      for (const variant of list) expect(seen.has(variant), `${name}: ${variant}`).toBe(true);
    }
    expect(new Set(bots.map((b) => b.sign)).size).toBe(256);
    for (const bot of bots) expect(bot.accent).not.toBe(bot.tone);
  });

  it("the Ifa almond eyes are one of the eye styles", () => {
    expect(BOT_PARTS.eyes).toContain("almond");
  });

  it.each(Object.entries(BOT_PARTS).filter(([n]) => n !== "tone" && n !== "accent"))("every %s variant draws in every style", (name, list) => {
    const base = botFromSeed("coverage");
    const drawn = new Set<string>();
    for (const variant of list) {
      for (const style of BOT_STYLES) {
        const parts = { ...base, [name]: variant } as BotParts;
        const svg = botSvg(parts, HEX_COLORS, { style });
        expect(svg, `${name}=${variant} ${style}`).not.toMatch(/NaN|undefined|null/);
        expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100"/);
        if (style === "flat") drawn.add(svg);
      }
    }
    // Each variant changes the drawing (« none » included, against the others).
    expect(drawn.size, name).toBe(list.length);
  });

  it("almond eyes are drawn as an almond with a pupil; screen eyes sit in a panel that does not blink", () => {
    const colors = themeColors(botFromSeed("x"));
    const almond = drawBot(resolveBot("x", { eyes: "almond" }), colors, cssMix);
    expect(layer(almond, "blink")?.children?.[0].tag).toBe("path");
    expect(layer(almond, "pupils")?.children).toHaveLength(2);
    expect(layer(almond, "socket")).toBeUndefined();
    const screen = drawBot(resolveBot("x", { eyes: "screen" }), colors, cssMix);
    expect(layer(screen, "socket")?.children).toHaveLength(1);
    expect(layer(screen, "pupils")?.children).toHaveLength(2);
  });

  it("the fa accessory draws the bot's Fa sign: one or two marks per position", () => {
    const marks = (sign: number) => layer(drawBot(resolveBot("x", { head: "square", accessory: "fa", sign }), HEX_COLORS, hexMix), "head")!.children!.filter((c) => c.tag === "circle").length;
    expect(marks(0)).toBe(8);
    expect(marks(255)).toBe(16);
    expect(marks(0b10100000)).toBe(10);
  });
});

describe("states", () => {
  it("each state adds its own animated parts", () => {
    const bot = resolveBot("states", { mouth: "smile" });
    const draw = (state: (typeof BOT_STATES)[number]) => drawBot(bot, HEX_COLORS, hexMix, { state });
    expect(layer(draw("idle"), "speech")).toBeUndefined();
    expect(layer(draw("idle"), "mouth")?.attrs.display).toBeUndefined();
    expect(layer(draw("speaking"), "speech")?.children).toHaveLength(5);
    expect(layer(draw("speaking"), "mouth")?.attrs.display).toBe("none");
    expect(layer(draw("thinking"), "think")?.children).toHaveLength(3);
    expect(layer(draw("listening"), "waves")).toBeDefined();
    expect(layer(draw("listening"), "mouth")?.attrs.display).toBeUndefined();
  });
});

describe("paint and files", () => {
  it("live colours are the theme's CSS variables; files are hex only", () => {
    const bot = resolveBot("paint", { tone: "brand-2", accent: "brand-3" });
    const live = values(drawBot(bot, themeColors(bot), cssMix)).join(" ");
    expect(live).toContain("var(--brand-2, var(--primary))");
    expect(live).toContain("var(--background)");
    for (const style of BOT_STYLES) {
      const svg = botSvg(bot, HEX_COLORS, { style });
      expect(svg).not.toContain("var(");
      expect(svg).not.toContain("color-mix");
      for (const fill of svg.match(/(fill|stroke)="[^"]*"/g) ?? []) expect(fill).toMatch(/="(none|#[0-9a-f]{6})"/);
    }
  });

  it("custom colours replace the theme's", () => {
    const bot = botFromSeed("custom");
    const colors = themeColors(bot, { color: "#123456", accent: "#abcdef" });
    expect(colors.body).toBe("#123456");
    expect(colors.accent).toBe("#abcdef");
    expect(botReact(bot, { color: "#123456" })).toContain("#123456");
  });

  it("hexMix mixes in sRGB", () => {
    expect(hexMix("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(hexMix("#c4521a", "#0d0e0b", 1)).toBe("#c4521a");
    expect(hexMix("#abc", "#000", 0)).toBe("#000000");
  });

  it("the SVG file has a title, a tile or not, and a circle tile on request", () => {
    const bot = botFromSeed("file");
    expect(botSvg(bot, HEX_COLORS, { title: "Agent <1>" })).toContain("<title>Agent &lt;1&gt;</title>");
    expect(botSvg(bot, HEX_COLORS)).toContain('<rect width="100" height="100" rx="24"');
    expect(botSvg(bot, HEX_COLORS, { shape: "circle" })).toContain('rx="50"');
    expect(botSvg(bot, HEX_COLORS, { background: false })).not.toContain('width="100" height="100"');
  });

  it("the React file is a component in camelCase attributes", () => {
    const code = botReact(botFromSeed("react"), { name: "SupportBot", title: "Support" });
    expect(code.startsWith('import type { SVGProps } from "react";\n\nexport function SupportBot(props: SVGProps<SVGSVGElement>) {')).toBe(true);
    expect(code).toContain('aria-label="Support"');
    expect(code).not.toContain("stroke-width");
    expect(code).toContain("strokeWidth=");
  });
});
