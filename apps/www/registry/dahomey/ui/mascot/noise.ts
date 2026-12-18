/** Side of the noise volume, in texels. */
export const NOISE_SIZE = 32;

/*
 * Derived from Hairline Mascots — Free Starter (@hairline/mascot), https://hairlineui.com/mascots
 * MIT License · Copyright (c) Hairline UI · https://opensource.org/licenses/MIT
 * Changes: extracted into its own module, typed, shared by every mascot on the page.
 */

/**
 * The 32³ RGBA noise volume the shaders sample: R = cellular strands (fur, fibres),
 * G = smooth value noise, B = per-cell random, A = 1. Built once, ~130 kB.
 */
let volume: Uint8Array | null = null;

export function noiseVolume(): Uint8Array {
  if (volume) return volume;
  const C = 8;
  const N = NOISE_SIZE;
  const total = C * C * C;
  const px = new Float32Array(total);
  const py = new Float32Array(total);
  const pz = new Float32Array(total);
  const vg = new Float32Array(total);
  const h3 = (x: number, y: number, z: number, s: number) => {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  for (let z = 0; z < C; z++)
    for (let y = 0; y < C; y++)
      for (let x = 0; x < C; x++) {
        const i = (z * C + y) * C + x;
        px[i] = 0.08 + h3(x, y, z, 1) * 0.84;
        py[i] = 0.08 + h3(x, y, z, 2) * 0.84;
        pz[i] = 0.08 + h3(x, y, z, 3) * 0.84;
        vg[i] = h3(x, y, z, 4);
      }
  const out = new Uint8Array(N * N * N * 4);
  let ptr = 0;
  const at = (z: number, y: number, x: number) => vg[(z * C + y) * C + x]!;
  for (let z = 0; z < N; z++) {
    const fzA = (z + 0.5) * (C / N);
    const iz = Math.floor(fzA);
    const fz = fzA - iz;
    const sz = fz * fz * (3 - 2 * fz);
    const z0 = iz & 7;
    const z1 = (z0 + 1) & 7;
    for (let y = 0; y < N; y++) {
      const fyA = (y + 0.5) * (C / N);
      const iy = Math.floor(fyA);
      const fy = fyA - iy;
      const sy = fy * fy * (3 - 2 * fy);
      const y0 = iy & 7;
      const y1 = (y0 + 1) & 7;
      for (let x = 0; x < N; x++) {
        const fxA = (x + 0.5) * (C / N);
        const ix = Math.floor(fxA);
        const fx = fxA - ix;
        const sx = fx * fx * (3 - 2 * fx);
        const x0 = ix & 7;
        const x1 = (x0 + 1) & 7;
        let minD2 = 2.0;
        for (let dz = -1; dz <= 1; dz++) {
          const nz = (iz + dz + C) & 7;
          for (let dy = -1; dy <= 1; dy++) {
            const row = (nz * C + ((iy + dy + C) & 7)) * C;
            for (let dx = -1; dx <= 1; dx++) {
              const id = row + ((ix + dx + C) & 7);
              const rx = dx + px[id]! - fx;
              const ry = dy + py[id]! - fy;
              const rz = dz + pz[id]! - fz;
              const d2 = rx * rx + ry * ry + rz * rz;
              if (d2 < minD2) minD2 = d2;
            }
          }
        }
        const g00 = at(z0, y0, x0) + (at(z0, y0, x1) - at(z0, y0, x0)) * sx;
        const g10 = at(z0, y1, x0) + (at(z0, y1, x1) - at(z0, y1, x0)) * sx;
        const g01 = at(z1, y0, x0) + (at(z1, y0, x1) - at(z1, y0, x0)) * sx;
        const g11 = at(z1, y1, x0) + (at(z1, y1, x1) - at(z1, y1, x0)) * sx;
        const a = g00 + (g10 - g00) * sy;
        const b = g01 + (g11 - g01) * sy;
        out[ptr++] = Math.round(Math.max(0, Math.min(1, 1 - Math.sqrt(minD2) * 1.1)) * 255);
        out[ptr++] = Math.round((a + (b - a) * sz) * 255);
        out[ptr++] = Math.round(h3(x0, y0, z0, 5) * 255);
        out[ptr++] = 255;
      }
    }
  }
  volume = out;
  return out;
}
