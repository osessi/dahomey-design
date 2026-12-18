/*
 * The WebGL side of the mesh gradient: one full-screen triangle and a fragment shader that blends
 * 2 to 8 colour points in OKLab by inverse distance, warps the plane with fractal gradient noise,
 * and adds film grain. Raw WebGL 1, no dependency. The points drift on slow, seeded orbits.
 */
import {
  hexToOklab,
  hexToRgb,
  MAX_COLORS,
  MESH_FALLOFF,
  MESH_SOFTNESS,
  meshColorAt,
  meshLayout,
  oklabToHex,
  oklabToRgb,
  oklch,
  rgbToHex,
  seededRandom,
  type Oklab,
} from "@/components/dahomey/lumieres/gradient-core";

export type MeshSettings = {
  /** Resolved colours, as #rrggbb. 2 to 8. */
  colors: string[];
  /** Where each colour sits, in percent; a seeded spread when missing. */
  points?: { x: number; y: number }[];
  /** Time multiplier: 0 still, 1 lively. */
  speed: number;
  /** Size of the noise that bends the colours: small values give wide, slow folds. */
  noiseScale: number;
  /** How far the noise bends the colours, 0 to 1. */
  distortion: number;
  /** Film grain, 0 to 1. */
  grain: number;
  seed: number;
};

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uLab[${MAX_COLORS}];
uniform vec2 uPos[${MAX_COLORS}];
uniform float uCount;
uniform float uNoise;
uniform float uWarp;
uniform float uGrain;
uniform float uSeed;

// A hash without sin(), stable at every precision (after Dave Hoskins' hash12, written anew).
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Smooth value noise, 0..1, quintic fade: wide, slow folds with no edge.
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash(i + uSeed);
  float b = hash(i + vec2(1.0, 0.0) + uSeed);
  float c = hash(i + vec2(0.0, 1.0) + uSeed);
  float d = hash(i + vec2(1.0, 1.0) + uSeed);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float field(vec2 p) {
  return 0.65 * noise(p) + 0.35 * noise(p * 1.9 + vec2(3.1, 7.4));
}

float toGamma(float c) {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * pow(c, 1.0 / 2.4) - 0.055;
}

vec3 oklabToSrgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
  lin = clamp(lin, 0.0, 1.0);
  return vec3(toGamma(lin.r), toGamma(lin.g), toGamma(lin.b));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1.0 - uv.y;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // One gentle warp: two slow, wide noise fields push the plane a little.
  vec2 bend = vec2(field(p * uNoise + vec2(0.0, t * 0.05)), field(p * uNoise + vec2(4.1, 1.7) - vec2(t * 0.04, 0.0))) - 0.5;
  p += uWarp * 0.35 * bend;

  // Inverse-distance blend in OKLab: wide soft masses, no edges.
  vec3 acc = vec3(0.0);
  float w = 0.0;
  for (int i = 0; i < ${MAX_COLORS}; i++) {
    if (float(i) >= uCount) break;
    vec2 d = p - vec2(uPos[i].x * aspect, uPos[i].y);
    float k = 1.0 / pow(dot(d, d) + ${MESH_SOFTNESS.toFixed(4)}, ${MESH_FALLOFF.toFixed(2)});
    acc += uLab[i] * k;
    w += k;
  }
  vec3 rgb = oklabToSrgb(acc / w);

  // Fine, discreet grain, then a triangular dither of one level against banding.
  float g = hash(gl_FragCoord.xy + fract(floor(t * 24.0) * 0.618) * 113.0) - 0.5;
  rgb += g * uGrain * 0.07;
  rgb += (hash(gl_FragCoord.xy + 17.0) + hash(gl_FragCoord.xy * 1.3 + 41.0) - 1.0) / 255.0;
  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}
`;

/** Where each point is at time t: its place plus a slow seeded orbit (in 0..1 of the frame). */
export function driftPoints(base: { x: number; y: number }[], t: number, seed: number): [number, number][] {
  const rand = seededRandom(seed * 7919 + 13);
  return base.map((p) => {
    const fx = 0.07 + rand() * 0.08;
    const fy = 0.06 + rand() * 0.08;
    const px = rand() * Math.PI * 2;
    const py = rand() * Math.PI * 2;
    const amp = 0.035 + rand() * 0.035;
    return [p.x / 100 + Math.sin(t * fx + px) * amp, p.y / 100 + Math.cos(t * fy + py) * amp];
  });
}

export type MeshRenderer = {
  update(settings: MeshSettings): void;
  /** Draws one frame at time t, in seconds of animation (already multiplied by the speed). */
  draw(t: number): void;
  /** Sets the drawing buffer size, in device pixels. */
  resize(width: number, height: number): void;
  destroy(): void;
  readonly canvas: HTMLCanvasElement;
};

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** A renderer on a canvas; null when WebGL is missing or the shader does not compile. */
export function createMeshRenderer(canvas: HTMLCanvasElement, initial: MeshSettings, { preserve = false }: { preserve?: boolean } = {}): MeshRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: preserve, powerPreference: "low-power" });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the screen.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl!.getUniformLocation(program, n);
  const loc = { res: u("uRes"), time: u("uTime"), lab: u("uLab"), pos: u("uPos"), count: u("uCount"), noise: u("uNoise"), warp: u("uWarp"), grain: u("uGrain"), seed: u("uSeed") };

  let settings = initial;
  let base: { x: number; y: number }[] = [];
  const labs = new Float32Array(MAX_COLORS * 3);
  const pos = new Float32Array(MAX_COLORS * 2);

  const apply = (s: MeshSettings) => {
    settings = s;
    const colors = s.colors.slice(0, MAX_COLORS);
    colors.forEach((c, i) => {
      const lab = hexToOklab(c) ?? [0.5, 0, 0];
      labs.set(lab, i * 3);
    });
    base = s.points?.length === colors.length ? s.points : meshLayout(colors.length, s.seed);
    gl!.uniform3fv(loc.lab, labs);
    gl!.uniform1f(loc.count, colors.length);
    gl!.uniform1f(loc.noise, s.noiseScale);
    gl!.uniform1f(loc.warp, s.distortion);
    gl!.uniform1f(loc.grain, s.grain);
    gl!.uniform1f(loc.seed, (s.seed % 997) * 0.731);
  };
  apply(initial);

  return {
    canvas,
    update: apply,
    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width));
      canvas.height = Math.max(1, Math.round(height));
      gl!.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(t) {
      const drift = driftPoints(base, t, settings.seed);
      drift.forEach(([x, y], i) => pos.set([x, y], i * 2));
      gl!.uniform2fv(loc.pos, pos);
      gl!.uniform2f(loc.res, canvas.width, canvas.height);
      gl!.uniform1f(loc.time, t);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    },
    destroy() {
      gl!.deleteBuffer(buffer);
      gl!.deleteProgram(program);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
      gl!.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/**
 * A computed colour in a form a 2D canvas may not read (oklab(), oklch(), color(srgb …), what
 * color-mix() computes to) → #rrggbb; null for anything else.
 */
export function parseComputedColor(value: string): string | null {
  const num = (v: string, pctScale = 1) => (v.endsWith("%") ? (parseFloat(v) / 100) * pctScale : parseFloat(v));
  const m = value.trim().match(/^(oklab|oklch|color)\(\s*(srgb\s+)?([^)\/]+?)(\s*\/\s*[^)]+)?\)$/i);
  if (!m) return null;
  const parts = m[3].trim().split(/\s+/);
  if (parts.length < 3 || parts.some((x) => x === "none")) return null;
  const fn = m[1].toLowerCase();
  if (fn === "oklab") return oklabToHex([num(parts[0]), num(parts[1], 0.4), num(parts[2], 0.4)]);
  if (fn === "oklch") return oklch(num(parts[0]), num(parts[1], 0.4), parseFloat(parts[2]));
  if (fn === "color" && m[2]) return rgbToHex([num(parts[0]), num(parts[1]), num(parts[2])]);
  return null;
}

/** A CSS colour (hex, var(), color-mix(), oklch(), a name) → #rrggbb. */
export function resolveColor(value: string, scope?: Element | null): string {
  const v = value.trim();
  if (hexToRgb(v) && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return v.toLowerCase();
  if (typeof document === "undefined") return "#808080";
  let css = v;
  if (v.includes("var(")) {
    const probe = document.createElement("span");
    probe.style.color = v;
    probe.style.display = "none";
    (scope ?? document.body).appendChild(probe);
    css = getComputedStyle(probe).color;
    probe.remove();
  }
  const parsed = parseComputedColor(css);
  if (parsed) return parsed;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "#808080";
  ctx.fillStyle = "#808080";
  ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * A still of the mesh at a given size, for a PNG: drawn with WebGL on a canvas of its own, or
 * computed point by point (without the noise warp) when WebGL is missing.
 */
export function renderMeshStill(settings: MeshSettings, width: number, height: number, t = 0): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const r = createMeshRenderer(canvas, settings, { preserve: true });
  if (r) {
    r.resize(width, height);
    r.draw(t);
    // Copy to a 2D canvas so the WebGL context can be released right away.
    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    out.getContext("2d")?.drawImage(canvas, 0, 0);
    r.destroy();
    return out;
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const base = settings.points?.length === settings.colors.length ? settings.points : meshLayout(settings.colors.length, settings.seed);
  const pts = settings.colors.map((c, i) => ({ lab: (hexToOklab(c) ?? [0.5, 0, 0]) as Oklab, x: base[i].x, y: base[i].y }));
  // Computed on a small grid, then scaled up smoothly.
  const sw = Math.min(320, width);
  const sh = Math.max(1, Math.round((sw * height) / width));
  const small = document.createElement("canvas");
  small.width = sw;
  small.height = sh;
  const sctx = small.getContext("2d")!;
  const img = sctx.createImageData(sw, sh);
  for (let y = 0; y < sh; y++)
    for (let x = 0; x < sw; x++) {
      const rgb = oklabToRgb(meshColorAt(pts, (x / sw) * 100, (y / sh) * 100, width / height));
      const o = (y * sw + x) * 4;
      img.data[o] = rgb[0] * 255;
      img.data[o + 1] = rgb[1] * 255;
      img.data[o + 2] = rgb[2] * 255;
      img.data[o + 3] = 255;
    }
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, width, height);
  return canvas;
}
