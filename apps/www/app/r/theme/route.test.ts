import { describe, expect, it } from "vitest";
import { onColor } from "../../../lib/theme/contrast";
import { PRESETS } from "../../../lib/theme/presets";
import { GET } from "./route";

const call = (qs: string) => GET(new Request(`http://localhost/r/theme?${qs}`));

describe("GET /r/theme", () => {
  it("rejects a colour name with 400", async () => {
    const res = await call("primary=red");
    expect(res.status).toBe(400);
    expect(await res.json()).toHaveProperty("error");
  });

  it("rejects a missing or malformed brand colour", async () => {
    expect((await call("primary=%23e0692b&brand2=%23zzz")).status).toBe(400);
    expect((await call("")).status).toBe(400);
  });

  it("returns a registry:theme item", async () => {
    const res = await call("primary=%23e0692b&brand2=%236f60e6&brand3=%233d9a8b");
    expect(res.status).toBe(200);
    const item = await res.json();
    expect(item.$schema).toBe("https://ui.shadcn.com/schema/registry-item.json");
    expect(item.type).toBe("registry:theme");
    expect(item.cssVars.dark.primary).toBe("#e0692b");
    expect(item.cssVars.light.primary).toBe("#e0692b");
    expect(item.cssVars.dark["primary-foreground"]).toBe(onColor("#e0692b"));
    expect(item.cssVars.dark.ring).toBe("#e0692b");
    expect(item.cssVars.dark["brand-2"]).toBe("#6f60e6");
    expect(item.cssVars.light["brand-3"]).toBe("#3d9a8b");
    expect(item.cssVars.dark["surface-3"]).toBe("#25271f");
    expect(item.cssVars.light["surface-1"]).toBe("#ffffff");
    expect(item.cssVars.theme["color-surface-2"]).toBe("var(--surface-2)");
    expect(item.cssVars.theme["color-brand-2"]).toBe("var(--brand-2)");
  });

  it("defaults brand-2 and brand-3 to the primary when omitted", async () => {
    const res = await call("primary=%232f9a62");
    expect(res.status).toBe(200);
    const item = await res.json();
    expect(item.cssVars.dark["brand-2"]).toBe("#2f9a62");
  });

  it("serves a preset with its own light and dark colours", async () => {
    const res = await call("preset=encre");
    expect(res.status).toBe(200);
    const item = await res.json();
    expect(item.name).toBe("dahomey-theme-encre");
    expect(item.cssVars.light.primary).toBe(PRESETS.encre.light.primary);
    expect(item.cssVars.dark.primary).toBe(PRESETS.encre.dark.primary);
    expect(item.cssVars.dark["primary-foreground"]).toBe(onColor(PRESETS.encre.dark.primary));
    expect(item.cssVars.light["brand-3"]).toBe(PRESETS.encre.light.brand3);
    expect(item.cssVars.light["surface-2"]).toBe("#efeee8");
  });

  it("rejects an unknown preset", async () => {
    expect((await call("preset=gold")).status).toBe(400);
  });

  it("lets caches keep good answers, not errors", async () => {
    expect((await call("preset=kente")).headers.get("Cache-Control")).toMatch(/public, max-age=\d+/);
    expect((await call("primary=%23123456")).headers.get("Cache-Control")).toMatch(/s-maxage=\d+/);
    expect((await call("preset=gold")).headers.get("Cache-Control")).toBe("no-store");
  });

  it("rejects an empty or inherited preset name", async () => {
    expect((await call("preset=")).status).toBe(400);
    expect((await call("preset=__proto__")).status).toBe(400);
    expect((await call("preset=toString")).status).toBe(400);
  });

  it("takes the first preset, and the preset over colours", async () => {
    expect((await (await call("preset=kente&preset=nuit")).json()).name).toBe("dahomey-theme-kente");
    const item = await (await call("preset=kente&primary=%23123456")).json();
    expect(item.cssVars.light.primary).toBe(PRESETS.kente.light.primary);
  });
});
