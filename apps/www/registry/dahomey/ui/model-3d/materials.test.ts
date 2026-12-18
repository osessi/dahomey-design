import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { applyLook, grainOf, isNebula, prepareLook, roleOf, type Palette } from "./materials";

const palette: Palette = { primary: new THREE.Color("#238052"), brand2: new THREE.Color("#6f60e6"), brand3: new THREE.Color("#3d9a8b") };

function scene() {
  const root = new THREE.Group();
  const add = (name: string, opts: THREE.MeshPhysicalMaterialParameters = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshPhysicalMaterial({ name, color: "#c4521a", roughness: 0.3, ...opts }));
    root.add(m);
    return m;
  };
  return { root, body: add("dh_primary"), glow: add("dh_brand2_glow", { emissive: "#6f60e6" }), metal: add("dh_silver", { metalness: 1, color: "#e8eaec" }), wood: add("dh_wood"), soft: add("dh_primary_soft", { roughness: 0.55 }) };
}
const mat = (m: THREE.Mesh) => m.material as THREE.MeshPhysicalMaterial;

describe("materials", () => {
  it("reads the role from the name", () => {
    expect(roleOf("dh_primary")).toBe("primary");
    expect(roleOf("dh_primary_soft")).toBe("primary");
    expect(roleOf("dh_brand3_glow")).toBe("brand3");
    expect(roleOf("dh_silver")).toBeNull();
    expect(roleOf("dh_primaryx")).toBeNull();
    expect(grainOf("dh_wood.001")?.base).toBe("#7a4322");
    expect(isNebula("dh_nebula")).toBe(true);
  });

  it("clones the materials, so the loaded model is never changed", () => {
    const { root, body } = scene();
    const before = body.material;
    prepareLook(root);
    expect(body.material).not.toBe(before);
  });

  it("paints themed parts in the theme, lit parts glow in it, others keep their look", () => {
    const s = scene();
    applyLook(prepareLook(s.root), palette, "auto");
    expect(mat(s.body).color.getHexString()).toBe(palette.primary.getHexString());
    expect(mat(s.glow).color.getHexString()).toBe(palette.brand2.getHexString());
    expect(mat(s.glow).emissive.getHex()).not.toBe(0);
    expect(mat(s.metal).color.getHexString()).toBe(new THREE.Color("#e8eaec").getHexString());
    expect(mat(s.wood).color.getHexString()).toBe(new THREE.Color("#7a4322").getHexString());
  });

  it("presets change the themed parts and come back to the authored look", () => {
    const s = scene();
    const look = prepareLook(s.root);
    applyLook(look, palette, "silver");
    expect(mat(s.body).metalness).toBe(1);
    expect(mat(s.soft).metalness).toBe(0);
    applyLook(look, palette, "glass");
    expect(mat(s.body).transmission).toBe(1);
    expect(mat(s.body).metalness).toBe(0);
    applyLook(look, palette, "matte");
    expect(mat(s.body).roughness).toBeGreaterThan(0.6);
    expect(mat(s.body).transmission).toBe(0);
    applyLook(look, palette, "glossy");
    expect(mat(s.body).clearcoat).toBe(1);
    applyLook(look, palette, "auto");
    expect(mat(s.body).roughness).toBeCloseTo(0.3);
    expect(mat(s.body).clearcoat).toBe(0);
  });

  it("clay greys every part and puts out the lights", () => {
    const s = scene();
    applyLook(prepareLook(s.root), palette, "clay");
    for (const m of [s.body, s.glow, s.metal, s.wood]) {
      expect(mat(m).color.getHexString()).toBe(new THREE.Color("#e6e1d8").getHexString());
      expect(mat(m).metalness).toBe(0);
    }
    expect(mat(s.glow).emissive.getHex()).toBe(0);
  });
});
