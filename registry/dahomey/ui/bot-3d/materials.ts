/*
 * The noise texture follows the Ifa orb, github.com/osessi/ifa apps/desktop/src/orb/renderer.ts.
 * Copyright 2026 Sêssi (github.com/osessi)
 * Licensed under the Apache License, Version 2.0: http://www.apache.org/licenses/LICENSE-2.0
 */

import * as THREE from "three";

import { FACE_FRAGMENT, FACE_VERTEX } from "./shaders";

/** Smooth value noise, period 16 cells, baked into a 64³ texture (the orb head's nebula). */
export function noiseTexture(): THREE.Data3DTexture {
  const P = 16;
  const N = 64;
  const S = N / P;
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const lattice = new Float32Array(P * P * P).map(rand);
  const at = (x: number, y: number, z: number) => lattice[(x % P) + (y % P) * P + (z % P) * P * P]!;
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const data = new Uint8Array(N * N * N);
  for (let z = 0; z < N; z++)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const [ix, iy, iz] = [Math.floor(x / S), Math.floor(y / S), Math.floor(z / S)];
        const [fx, fy, fz] = [fade((x % S) / S), fade((y % S) / S), fade((z % S) / S)];
        const v = lerp(
          lerp(lerp(at(ix, iy, iz), at(ix + 1, iy, iz), fx), lerp(at(ix, iy + 1, iz), at(ix + 1, iy + 1, iz), fx), fy),
          lerp(
            lerp(at(ix, iy, iz + 1), at(ix + 1, iy, iz + 1), fx),
            lerp(at(ix, iy + 1, iz + 1), at(ix + 1, iy + 1, iz + 1), fx),
            fy,
          ),
          fz,
        );
        data[x + y * N + z * N * N] = Math.round(v * 255);
      }
  const tex = new THREE.Data3DTexture(data, N, N, N);
  tex.format = THREE.RedFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

/** Fine streaks along u: the roughness of brushed metal. */
export function brushedTexture(): THREE.DataTexture {
  const W = 512;
  const H = 128;
  const data = new Uint8Array(W * H * 4);
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const rows = Array.from({ length: H }, () => rand());
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const streak = rows[y]! * 0.6 + rand() * 0.15 + 0.25 * Math.sin((x / W) * Math.PI * 2 * (1 + rows[y]! * 3));
      const v = Math.round(150 + streak * 90);
      const i = (x + y * W) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.min(255, v);
      data[i + 3] = 255;
    }
  const tex = new THREE.DataTexture(data, W, H);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** The soft contact shadow under a floating bot (black, never coloured). */
export function shadowTexture(): THREE.DataTexture {
  const S = 128;
  const data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = (x + 0.5) / S - 0.5;
      const dy = (y + 0.5) / S - 0.5;
      const r = Math.hypot(dx, dy) * 2;
      const a = Math.max(0, 1 - r) ** 2.2;
      const i = (x + y * S) * 4;
      data[i] = data[i + 1] = data[i + 2] = 0;
      data[i + 3] = Math.round(a * 255);
    }
  const tex = new THREE.DataTexture(data, S, S);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Textures every bot shares (made once per renderer). */
export interface SharedTextures {
  noise: THREE.Data3DTexture;
  brushed: THREE.DataTexture;
  shadow: THREE.DataTexture;
}

/** Glazed ceramic: a coloured body under a glossy clear glaze, soft at grazing angles. */
export function ceramic(color: THREE.Color): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    // Sheen stands in for subsurface light at the silhouette.
    sheen: 0.5,
    sheenRoughness: 0.5,
    sheenColor: color.clone().lerp(new THREE.Color(1, 1, 1), 0.55),
    specularIntensity: 0.6,
    envMapIntensity: 0.85,
  });
}

/**
 * Soft-touch silicone: a satin body under a thin wet coat, velvety at the silhouette. It reads
 * soft where ceramic reads hard.
 */
export function soft(color: THREE.Color): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    sheen: 1,
    sheenRoughness: 0.3,
    sheenColor: color.clone().lerp(new THREE.Color(1, 1, 1), 0.4),
    specularIntensity: 0.45,
    envMapIntensity: 0.8,
  });
}

/** Brushed silver. */
export function silver(t: SharedTextures, repeat = 1): THREE.MeshPhysicalMaterial {
  const map = t.brushed.clone();
  map.repeat.set(repeat, 1);
  map.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.78, 0.8, 0.83),
    metalness: 1,
    roughness: 0.42,
    roughnessMap: map,
    clearcoat: 0.2,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.15,
  });
}

/** Dark glossy glass of screens and visors. */
export function darkGlass(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.006, 0.007, 0.009),
    metalness: 0,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    ior: 1.5,
    specularIntensity: 0.6,
    envMapIntensity: 0.8,
  });
}

/**
 * Frosted glass: milky and translucent, what is inside shows through softened. Blended, not
 * transmissive: three's transmission pass costs a second scene render per bot and per frame.
 */
export function frosted(tint = new THREE.Color(1, 1, 1)): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0,
    roughness: 0.3,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    clearcoat: 1,
    clearcoatRoughness: 0.25,
    sheen: 1,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(1, 1, 1),
    envMapIntensity: 1,
  });
}

/** A soft emissive light (LEDs, rings): crisp, no glow around it. */
export function lamp(color: THREE.Color): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ color, toneMapped: true });
}

/** Uniforms of a face screen. */
export interface FaceUniforms {
  uEye: { value: THREE.Color };
  uLook: { value: THREE.Vector2 };
  uOrigin: { value: THREE.Vector2 };
  uSize: { value: THREE.Vector2 };
  uOpen: { value: number };
  uSquint: { value: number };
  uHappy: { value: number };
  uVoice: { value: number };
  uThink: { value: number };
  uListen: { value: number };
  uSpeak: { value: number };
  uTime: { value: number };
  uHover: { value: number };
  uGap: { value: number };
  uEyeY: { value: number };
  uScale: { value: number };
  uMouthY: { value: number };
  uSmile: { value: number };
  uScan: { value: number };
  uSweep: { value: number };
  uStyle: { value: number };
}

export interface FaceLayout {
  /** UV point of the face's centre and the face size in face units per UV. */
  origin: [number, number];
  size: [number, number];
  gap: number;
  eyeY: number;
  scale: number;
  mouthY: number;
  smile: number;
  scan: number;
  sweep: number;
}

/** The light of a screen face, added over dark glass. */
export function faceMaterial(layout: FaceLayout): THREE.ShaderMaterial & { uniforms: FaceUniforms } {
  const uniforms: FaceUniforms = {
    uEye: { value: new THREE.Color(1, 1, 1) },
    uLook: { value: new THREE.Vector2() },
    uOrigin: { value: new THREE.Vector2(...layout.origin) },
    uSize: { value: new THREE.Vector2(...layout.size) },
    uOpen: { value: 1 },
    uSquint: { value: 0 },
    uHappy: { value: 0 },
    uVoice: { value: 0 },
    uThink: { value: 0 },
    uListen: { value: 0 },
    uSpeak: { value: 0 },
    uTime: { value: 0 },
    uHover: { value: 0 },
    uGap: { value: layout.gap },
    uEyeY: { value: layout.eyeY },
    uScale: { value: layout.scale },
    uMouthY: { value: layout.mouthY },
    uSmile: { value: layout.smile },
    uScan: { value: layout.scan },
    uSweep: { value: layout.sweep },
    uStyle: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({
    vertexShader: FACE_VERTEX,
    fragmentShader: FACE_FRAGMENT,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
    toneMapped: true,
  });
  return m as THREE.ShaderMaterial & { uniforms: FaceUniforms };
}
