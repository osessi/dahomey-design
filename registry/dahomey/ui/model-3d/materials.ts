import * as THREE from "three";

import type { Model3DPreset } from "./motion";

/**
 * Materials of a 3D model. Every material of the collection is named `dh_*` (three/lib/dh3d.py):
 * - `dh_primary*`, `dh_brand2*`, `dh_brand3*` take the theme's colours (`_glow` ones also light up);
 * - `dh_wood*`, `dh_hide`, `dh_gourd` get a procedural grain, `dh_nebula` Ifa's clouded glass,
 *   drawn in the shader from the model's own space, so no texture is downloaded;
 * - the others (silver, steel, ink, glass…) keep their authored look.
 * A preset changes the themed parts (matte, glossy, glass, silver), or greys everything (clay).
 */

export type Role = "primary" | "brand2" | "brand3";

export function roleOf(name: string): Role | null {
  const m = /^dh_(primary|brand2|brand3)(?:_|$)/.exec(name);
  return m ? (m[1] as Role) : null;
}

/** Procedural surfaces: two tones, a stretch along the up axis (grain), a scale and a contrast. */
interface Grain {
  base: string;
  second: string;
  stretch: number;
  scale: number;
  contrast: number;
}
const GRAINS: Record<string, Grain> = {
  dh_wood: { base: "#7a4322", second: "#4a2512", stretch: 0.12, scale: 7, contrast: 1 },
  dh_wood_dark: { base: "#3a2014", second: "#22120a", stretch: 0.12, scale: 7, contrast: 1 },
  dh_wood_light: { base: "#c08a52", second: "#9a6a3c", stretch: 0.12, scale: 7, contrast: 1 },
  dh_hide: { base: "#d8c3a0", second: "#c7ad86", stretch: 1, scale: 4, contrast: 0.4 },
  dh_gourd: { base: "#b8742f", second: "#9a5a24", stretch: 1, scale: 3, contrast: 0.35 },
  dh_straw: { base: "#c9a564", second: "#9c7a3e", stretch: 0.1, scale: 9, contrast: 1 },
  dh_terracotta: { base: "#a4512b", second: "#8c4424", stretch: 1, scale: 6, contrast: 0.3 },
};
export const grainOf = (name: string): Grain | null => GRAINS[name.replace(/\.\d+$/, "")] ?? null;
export const isNebula = (name: string) => /^dh_nebula(?:\.\d+)?$/.test(name);

export interface Palette {
  primary: THREE.Color;
  brand2: THREE.Color;
  brand3: THREE.Color;
}

const CLAY = new THREE.Color("#e6e1d8");
const SILVER = new THREE.Color("#e8eaec");
const WHITE = new THREE.Color(1, 1, 1);

/** What a material looked like as loaded, to come back to when the preset changes. */
interface Authored {
  color: THREE.Color;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  transmission: number;
  thickness: number;
  ior: number;
  emissive: THREE.Color;
  emissiveIntensity: number;
  attenuationColor: THREE.Color;
  attenuationDistance: number;
}

/** A model's materials, cloned for one view, with what each needs to be recoloured. */
export interface LookState {
  materials: { mat: THREE.MeshPhysicalMaterial; name: string; role: Role | null; authored: Authored; uniforms: ShaderUniforms | null }[];
  /** Model-space matrix the procedural shaders read (inverse of the model root's world matrix). */
  rootInverse: THREE.Matrix4;
}

interface ShaderUniforms {
  uRootInv: { value: THREE.Matrix4 };
  uTone: { value: THREE.Color };
  uSecond: { value: THREE.Color };
  uThird: { value: THREE.Color };
  uAmount: { value: number };
}

const toPhysical = (m: THREE.Material): THREE.MeshPhysicalMaterial => {
  if ((m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) return (m as THREE.MeshPhysicalMaterial).clone();
  const s = m as THREE.MeshStandardMaterial;
  const p = new THREE.MeshPhysicalMaterial({ name: m.name, color: s.color, roughness: s.roughness ?? 0.5, metalness: s.metalness ?? 0, map: s.map ?? null });
  if (s.emissive) p.emissive.copy(s.emissive);
  p.emissiveIntensity = s.emissiveIntensity ?? 1;
  return p;
};

/** Hash, value noise and fbm in GLSL (written for this file). */
const NOISE = /* glsl */ `
varying vec3 vModel;
uniform vec3 uTone;
uniform vec3 uSecond;
uniform vec3 uThird;
uniform float uAmount;
float dhHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float dhNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(dhHash(i), dhHash(i + vec3(1, 0, 0)), f.x), mix(dhHash(i + vec3(0, 1, 0)), dhHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(dhHash(i + vec3(0, 0, 1)), dhHash(i + vec3(1, 0, 1)), f.x), mix(dhHash(i + vec3(0, 1, 1)), dhHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float dhFbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * dhNoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
  return v;
}
`;

function grainShader(mat: THREE.MeshPhysicalMaterial, grain: Grain, uniforms: ShaderUniforms) {
  const lo = (0.5 - 0.2 * grain.contrast).toFixed(3);
  const hi = (0.5 + 0.2 * grain.contrast).toFixed(3);
  // The model's up axis is y (glTF): the grain stretches along it.
  const scale = `vec3(${grain.scale.toFixed(2)}, ${(grain.scale * grain.stretch).toFixed(3)}, ${grain.scale.toFixed(2)})`;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uRootInv;\nvarying vec3 vModel;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvModel = (uRootInv * modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${NOISE}`).replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      {
        vec3 q = vModel * ${scale};
        q += ${grain.stretch < 1 ? "1.2" : "0.3"} * vec3(dhNoise(q * 0.5), dhNoise(q * 0.5 + 7.1), dhNoise(q * 0.5 + 3.3));
        float g = smoothstep(${lo}, ${hi}, dhFbm(q));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uSecond, uTone, g), uAmount);
      }`,
    );
  };
  mat.customProgramCacheKey = () => `dh-grain-${grain.scale}-${grain.stretch}-${grain.contrast}`;
}

/** Ifa's clouded glass: dark depths, the primary colour in the clouds, the second ink in their hearts. */
function nebulaShader(mat: THREE.MeshPhysicalMaterial, uniforms: ShaderUniforms) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uRootInv;\nvarying vec3 vModel;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvModel = (uRootInv * modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${NOISE}\nvec3 dhCloud;`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 q = vModel * 1.7;
          q += 1.1 * vec3(dhNoise(q * 0.7), dhNoise(q * 0.7 + 5.2), dhNoise(q * 0.7 + 9.4));
          float n = dhFbm(q);
          vec3 deep = uTone * 0.16;
          vec3 c = mix(vec3(0.012, 0.01, 0.016), deep, smoothstep(0.38, 0.56, n));
          c = mix(c, uTone, smoothstep(0.54, 0.68, n));
          c = mix(c, uSecond, smoothstep(0.66, 0.8, n));
          dhCloud = c;
          diffuseColor.rgb = mix(diffuseColor.rgb, c, uAmount);
        }`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += dhCloud * 0.24 * uAmount;");
  };
  mat.customProgramCacheKey = () => "dh-nebula";
}

/** Clones the model's materials for one view and prepares their recolouring. */
export function prepareLook(root: THREE.Object3D): LookState {
  const state: LookState = { materials: [], rootInverse: new THREE.Matrix4() };
  const done = new Map<THREE.Material, THREE.MeshPhysicalMaterial>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const swap = (m: THREE.Material) => {
      const seen = done.get(m);
      if (seen) return seen;
      const mat = toPhysical(m);
      const name = m.name.replace(/\.\d+$/, "");
      const grain = grainOf(name);
      const nebula = isNebula(name);
      let uniforms: ShaderUniforms | null = null;
      if (grain || nebula) {
        // Blender's node graph does not export: the colours come from here, the shader adds the light.
        mat.color.set(grain ? grain.base : "#16121a");
        mat.emissive.setRGB(0, 0, 0);
        mat.emissiveMap = null;
        mat.map = null;
        uniforms = {
          uRootInv: { value: state.rootInverse },
          uTone: { value: mat.color.clone() },
          uSecond: { value: new THREE.Color(grain ? grain.second : "#6f60e6") },
          uThird: { value: new THREE.Color() },
          uAmount: { value: 1 },
        };
        if (grain) grainShader(mat, grain, uniforms);
        else nebulaShader(mat, uniforms);
      }
      state.materials.push({
        mat,
        name,
        role: nebula ? "primary" : roleOf(name),
        uniforms,
        authored: {
          color: mat.color.clone(),
          roughness: mat.roughness,
          metalness: mat.metalness,
          clearcoat: mat.clearcoat,
          clearcoatRoughness: mat.clearcoatRoughness,
          transmission: mat.transmission,
          thickness: mat.thickness,
          ior: mat.ior,
          emissive: mat.emissive.clone(),
          emissiveIntensity: mat.emissiveIntensity,
          attenuationColor: mat.attenuationColor.clone(),
          attenuationDistance: mat.attenuationDistance,
        },
      });
      done.set(m, mat);
      return mat;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material);
  });
  return state;
}

const lit = (c: THREE.Color) => c.r + c.g + c.b > 0.001;

/** Applies the palette and the preset to every material of a view. */
export function applyLook(state: LookState, palette: Palette, preset: Model3DPreset) {
  for (const { mat, name, role, authored: a, uniforms } of state.materials) {
    // Back to the authored look, then the theme, then the preset.
    mat.color.copy(a.color);
    mat.roughness = a.roughness;
    mat.metalness = a.metalness;
    mat.clearcoat = a.clearcoat;
    mat.clearcoatRoughness = a.clearcoatRoughness;
    mat.transmission = a.transmission;
    mat.thickness = a.thickness;
    mat.ior = a.ior;
    mat.emissive.copy(a.emissive);
    mat.emissiveIntensity = a.emissiveIntensity;
    mat.attenuationColor.copy(a.attenuationColor);
    mat.attenuationDistance = a.attenuationDistance;
    if (uniforms) uniforms.uAmount.value = 1;

    const tone = role ? palette[role] : null;
    if (tone) {
      if (uniforms) {
        uniforms.uTone.value.copy(palette.primary);
        uniforms.uSecond.value.copy(palette.brand2);
      } else {
        mat.color.copy(tone);
        // Lit parts (screens, lamps) glow in the colour, lightened so they read as light.
        if (lit(a.emissive)) mat.emissive.copy(tone).lerp(WHITE, 0.12);
      }
    } else if (uniforms) {
      uniforms.uTone.value.copy(a.color);
    }

    if (preset === "clay") {
      mat.color.copy(CLAY);
      mat.roughness = 0.88;
      mat.metalness = 0;
      mat.clearcoat = 0;
      mat.transmission = 0;
      mat.emissive.setRGB(0, 0, 0);
      if (uniforms) uniforms.uAmount.value = 0;
      continue;
    }
    if (!tone || lit(a.emissive) || name.endsWith("_soft")) continue;
    if (uniforms && preset !== "auto") uniforms.uAmount.value = 0;
    switch (preset) {
      case "matte":
        if (uniforms) mat.color.copy(tone);
        mat.roughness = 0.72;
        mat.metalness = 0;
        mat.clearcoat = 0;
        break;
      case "glossy":
        if (uniforms) mat.color.copy(tone);
        mat.roughness = 0.2;
        mat.metalness = 0;
        mat.clearcoat = 1;
        mat.clearcoatRoughness = 0.04;
        break;
      case "glass":
        mat.color.copy(tone).lerp(WHITE, 0.55);
        mat.roughness = 0.06;
        mat.metalness = 0;
        mat.clearcoat = 0;
        mat.transmission = 1;
        mat.ior = 1.5;
        mat.thickness = 0.35;
        mat.attenuationColor.copy(tone);
        mat.attenuationDistance = 0.6;
        break;
      case "silver":
        mat.color.copy(SILVER);
        mat.roughness = role === "primary" ? 0.16 : 0.3;
        mat.metalness = 1;
        mat.clearcoat = 0;
        break;
    }
  }
  for (const { mat } of state.materials) mat.needsUpdate = true;
}

/** A soft round contact shadow (alpha falls off from the centre). */
export function shadowTexture(): THREE.DataTexture {
  const S = 128;
  const data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const r = Math.hypot((x + 0.5) / S - 0.5, (y + 0.5) / S - 0.5) * 2;
      data[(x + y * S) * 4 + 3] = Math.round(Math.max(0, 1 - r) ** 2 * 255);
    }
  const tex = new THREE.DataTexture(data, S, S);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
