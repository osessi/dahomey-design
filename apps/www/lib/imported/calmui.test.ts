import { describe, expect, it } from "vitest";
import { swapBrandIcons, swapMedia } from "../../../../scripts/import-registry/sources/calmui.mjs";
import meta from "./calmui/meta.json";
import registry from "../../registry-calmui.json";

describe("Calm UI import transforms", () => {
  it("swaps lucide's former brand icons for neutral ones, keeping each local name", () => {
    expect(swapBrandIcons('import { DribbbleIcon, GithubIcon, MailIcon } from "lucide-react";')).toBe('import { PaletteIcon as DribbbleIcon, CodeIcon as GithubIcon, MailIcon } from "lucide-react";');
    expect(swapBrandIcons('import { Twitter } from "lucide-react";')).toBe('import { AtSign as Twitter } from "lucide-react";');
  });

  it("replaces stock photos with Dahomey renders, and faces with bot portraits", () => {
    expect(swapMedia('src="https://images.pexels.com/photos/1/a.jpeg"')).toMatch(/src="\/demo-media\/render-[\w-]+\.webp"/);
    expect(swapMedia('src="https://randomuser.me/api/portraits/men/1.jpg"')).toMatch(/src="\/demo-media\/avatars\/bot-[\w-]+\.webp"/);
    // In a team block, a stock photo is a portrait.
    expect(swapMedia('src="https://images.pexels.com/photos/1/a.jpeg"', { people: true })).toMatch(/\/demo-media\/avatars\/bot-/);
    // Calm UI's own pictures are copied next to the demo media.
    expect(swapMedia('src="/images/plan-smarter-illustration.png"')).toBe('src="/demo-media/calmui/plan-smarter-illustration.webp"');
  });
});

describe("Calm UI catalogue", () => {
  it("lists every item with a French title, never « Hero 01 »", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) expect(item.title).not.toMatch(/^(Hero|Features|FAQ|Team|Pricing|Stats|Button|Badge) ?\d+$/i);
    expect(meta.items.find((i) => i.slug === "verification-01")?.title).toBe("Vérification de l'adresse e-mail");
  });

  it("keeps duplicates installable without listing them, and ships nothing branded", () => {
    const listed = new Set(meta.items.map((i) => i.name));
    expect(registry.items.some((i) => i.name === "calm-button-01")).toBe(true);
    expect(listed.has("calm-button-01")).toBe(false);
    expect(registry.items.some((i) => i.name.startsWith("calm-logo-cloud"))).toBe(false);
    expect(registry.items.some((i) => i.name.startsWith("calm-integrations"))).toBe(false);
    // Dahomey's primitives are installed by URL, never shadcn's by name.
    for (const item of registry.items) for (const dep of item.registryDependencies ?? []) expect(dep).toMatch(/^https?:\/\//);
  });
});
