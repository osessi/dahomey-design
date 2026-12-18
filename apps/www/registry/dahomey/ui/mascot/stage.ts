import { MascotMotion, MOOD_ID, accentOf, darkOf, rotationMatrix, type Rgb } from "./motion";
import { NOISE_SIZE, noiseVolume } from "./noise";
import { UNIFORMS, VERTEX_SOURCE, fragmentSource, type UniformName } from "./shader";
import type { MascotCharacter, MascotMaterial, MascotMood } from "./types";

/**
 * One WebGL2 context for every mascot on the page. Each mascot owns a plain 2D canvas: the stage
 * draws it into a corner of one offscreen WebGL canvas, then copies that corner over. Browsers
 * keep only ~16 live WebGL contexts; a page of mascots uses one. The context is created when the
 * first mascot scrolls into view, a program per character and material is compiled on demand
 * (in parallel where the browser can), frames are drawn only for mascots on screen, at a lower
 * resolution and frame rate for small ones, and the loop stops when nothing moves.
 */

/** Device pixels per CSS pixel, at most; ray-marched pixels are expensive. */
export const MAX_PIXEL_RATIO = 1.5;
export const SMALL_PIXEL_RATIO = 1.25;
/** Under this CSS size a mascot is small: fewer pixels and frames. */
export const SMALL_PX = 150;
export const FPS = { large: 60, small: 30, soft: 10 } as const;
/** Time a frame may spend drawing; the rest wait, oldest first. */
export const FRAME_BUDGET_MS = 12;
/** Without a GPU (SwiftShader, llvmpipe) every mascot renders at this pixel ratio. */
const SOFT_PIXEL_RATIO = 0.5;
/** The gaze stops following a pointer that has been still this long. */
const POINTER_IDLE_MS = 4000;

export interface ViewProps {
  character: MascotCharacter;
  material: MascotMaterial;
  mood: MascotMood;
  /** Body and second colour, as CSS (read again on theme changes). */
  colors: () => { base: string; second: string };
  interactive: boolean;
  followPointer: boolean;
  /** One still frame, no loop. */
  reduced: boolean;
}

export interface ViewHandle {
  update(props: Partial<ViewProps>): void;
  recolor(): void;
  resize(): void;
  /** Pointer events on the mascot's own box. */
  press(e: PointerEvent): void;
  drag(e: PointerEvent): void;
  release(): void;
  detach(): void;
}

interface Program {
  program: WebGLProgram;
  uniforms: Record<UniformName, WebGLUniformLocation | null>;
  ready: boolean;
  failed: boolean;
}

class View {
  motion = new MascotMotion();
  ctx: CanvasRenderingContext2D | null;
  visible = false;
  dirty = true;
  css = 0;
  pw = 0;
  ph = 0;
  rect: DOMRect | null = null;
  lastDraw = -Infinity;
  base: Rgb = [0.95, 0.43, 0.48];
  second: Rgb = [1, 0.85, 0.85];
  rot = new Float32Array(9);

  constructor(
    readonly canvas: HTMLCanvasElement,
    public props: ViewProps,
  ) {
    this.ctx = canvas.getContext("2d");
    this.motion.setMood(props.mood);
    this.motion.moodMix = 1;
    this.readColors();
  }

  static soft = false;

  get small() {
    return this.css > 0 && this.css < SMALL_PX;
  }

  get key() {
    return `${this.props.character.slug}:${this.props.material}`;
  }

  readColors() {
    const css = this.props.colors();
    this.base = parseRgb(css.base) ?? parseRgb(this.props.character.color) ?? this.base;
    this.second = parseRgb(css.second) ?? parseRgb(this.props.character.second) ?? this.second;
    this.dirty = true;
  }

  fps() {
    if (View.soft) return FPS.soft;
    return this.small ? FPS.small : FPS.large;
  }
}

/** `rgb(r, g, b)` or `#rrggbb` as 0..1 channels. */
export function parseRgb(css: string | undefined): Rgb | null {
  if (!css) return null;
  const hex = /^#([0-9a-f]{6})$/i.exec(css.trim());
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(css.trim());
  if (rgb) return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255];
  return null;
}

const isDark = () => {
  const html = document.documentElement;
  // shadcn projects mark dark mode with a class, this site with data-theme.
  return html.classList.contains("dark") || html.dataset.theme === "dark";
};

class Stage {
  private gl: WebGL2RenderingContext | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private noise: WebGLTexture | null = null;
  private parallel: { COMPLETION_STATUS_KHR: number } | null = null;
  private programs = new Map<string, Program>();
  private failed = false;
  private views = new Set<View>();
  private io: IntersectionObserver | null = null;
  private theme: MutationObserver | null = null;
  private raf = 0;
  private pointerAt = -Infinity;
  private width = 0;
  private height = 0;
  private dark = true;
  private onFail = new Map<View, () => void>();
  /** A new program was linked this frame: the next waits, so a page of mascots never stalls on compiles. */
  private compiledThisFrame = false;

  attach(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void): ViewHandle {
    const view = new View(canvas, props);
    this.onFail.set(view, onFail);
    if (this.failed) queueMicrotask(onFail);
    if (this.views.size === 0) this.listen();
    this.views.add(view);
    this.measure(view);
    if (this.io) this.io.observe(canvas);
    else view.visible = true;
    this.wake();
    const local = (e: PointerEvent) => {
      const r = view.canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)] as const;
    };
    return {
      update: (next) => {
        const characterChanged = next.character && next.character !== view.props.character;
        view.props = { ...view.props, ...next };
        if (next.mood) view.motion.setMood(next.mood);
        if (characterChanged) view.readColors();
        view.dirty = true;
        this.wake();
      },
      recolor: () => {
        view.readColors();
        this.wake();
      },
      resize: () => {
        this.measure(view);
        this.wake();
      },
      press: (e) => {
        if (!view.props.interactive || view.props.reduced) return;
        const [x, y] = local(e);
        view.motion.press(x, y, performance.now());
        this.wake();
      },
      drag: (e) => {
        if (!view.props.interactive || view.props.reduced) return;
        const [x, y] = local(e);
        view.motion.drag(x, y);
      },
      release: () => {
        view.motion.release();
        this.wake();
      },
      detach: () => {
        this.io?.unobserve(canvas);
        this.views.delete(view);
        this.onFail.delete(view);
        if (this.views.size === 0) this.release();
      },
    };
  }

  /** A PNG of a mascot, `size` px square, a still frame of its mood on a transparent background. */
  async snapshot(props: Omit<ViewProps, "reduced" | "followPointer" | "interactive">, size: number): Promise<Blob | null> {
    const gl = this.ensure();
    if (!gl) return null;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const view = new View(canvas, { ...props, reduced: true, followPointer: false, interactive: false });
    view.css = view.pw = view.ph = size;
    let prog = this.program(view.key, props.character, props.material);
    for (let i = 0; i < 600 && !prog; i++) {
      await new Promise((r) => setTimeout(r, 16));
      this.compiledThisFrame = false;
      prog = this.program(view.key, props.character, props.material);
    }
    for (let i = 0; i < 600 && prog && !this.isReady(prog); i++) await new Promise((r) => setTimeout(r, 16));
    if (!prog || prog.failed) return null;
    view.motion.settle(performance.now());
    this.draw(gl, view, prog);
    if (this.views.size === 0) this.release();
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
  }

  private measure(view: View) {
    const r = view.canvas.getBoundingClientRect();
    view.css = Math.max(r.width, r.height);
    const ratio = View.soft ? SOFT_PIXEL_RATIO : Math.min(window.devicePixelRatio || 1, view.small ? SMALL_PIXEL_RATIO : MAX_PIXEL_RATIO);
    const w = Math.max(1, Math.round(r.width * ratio));
    const h = Math.max(1, Math.round(r.height * ratio));
    if (w !== view.pw || h !== view.ph) {
      view.pw = view.canvas.width = w;
      view.ph = view.canvas.height = h;
      view.dirty = true;
    }
  }

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.pointerAt = performance.now();
    for (const v of this.views) {
      if (!v.visible || v.props.reduced) continue;
      const r = v.rect ?? (v.rect = v.canvas.getBoundingClientRect());
      if (r.width <= 0) continue;
      const gx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * 0.5)) / Math.max(r.width * 1.15, 220)));
      const gy = Math.max(-1, Math.min(1, -(e.clientY - (r.top + r.height * 0.5)) / Math.max(r.height * 1.15, 220)));
      const lx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ly = -(((e.clientY - r.top) / r.height) * 2 - 1);
      v.motion.pointer(lx, ly, gx, gy, v.props.followPointer, v.props.interactive);
    }
    this.wake();
  };
  private onLeave = () => {
    this.pointerAt = -Infinity;
    for (const v of this.views) v.motion.rest();
    this.wake();
  };
  private onScroll = () => {
    for (const v of this.views) v.rect = null;
  };
  private onVisibility = () => this.wake();

  private listen() {
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("scroll", this.onScroll, { passive: true, capture: true });
    window.addEventListener("resize", this.onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    document.addEventListener("visibilitychange", this.onVisibility);
    if (typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            for (const v of this.views)
              if (v.canvas === e.target) {
                v.visible = e.isIntersecting;
                v.rect = null;
                v.dirty = true;
              }
          this.wake();
        },
        { rootMargin: "80px" },
      );
    }
    if (typeof MutationObserver === "function") {
      this.theme = new MutationObserver(() => {
        for (const v of this.views) v.readColors();
        this.wake();
      });
      this.theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-preset"] });
    }
  }

  /** The last mascot left: listeners, programs and the context go. */
  private release() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("scroll", this.onScroll, { capture: true });
    window.removeEventListener("resize", this.onScroll);
    document.documentElement.removeEventListener("pointerleave", this.onLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.io?.disconnect();
    this.io = null;
    this.theme?.disconnect();
    this.theme = null;
    const gl = this.gl;
    if (gl) {
      for (const p of this.programs.values()) gl.deleteProgram(p.program);
      if (this.noise) gl.deleteTexture(this.noise);
      if (this.vao) gl.deleteVertexArray(this.vao);
      this.canvas?.removeEventListener("webglcontextlost", this.onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    this.programs.clear();
    this.gl = null;
    this.canvas = null;
    this.vao = null;
    this.noise = null;
    this.width = this.height = 0;
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.fail();
  };

  private fail() {
    this.failed = true;
    for (const cb of this.onFail.values()) cb();
  }

  /** The context, created on the first frame a mascot is on screen; `null` without WebGL2. */
  private ensure(): WebGL2RenderingContext | null {
    if (this.gl) return this.gl;
    if (this.failed) return null;
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl2");
      canvas.addEventListener("webglcontextlost", this.onLost);
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|software|basic render/i.test(name)) {
        View.soft = true;
        for (const v of this.views) this.measure(v);
      }
      this.parallel = gl.getExtension("KHR_parallel_shader_compile");
      this.vao = gl.createVertexArray();
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_3D, tex);
      gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseVolume());
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, wrap, gl.REPEAT);
      this.noise = tex;
      this.canvas = canvas;
      this.gl = gl;
      return gl;
    } catch {
      this.fail();
      return null;
    }
  }

  /** The program of a character in a material, compiled once, on demand. */
  private program(key: string, character: MascotCharacter, material: MascotMaterial): Program | null {
    const gl = this.gl;
    if (!gl) return null;
    const known = this.programs.get(key);
    if (known) return known;
    if (this.compiledThisFrame) return null;
    this.compiledThisFrame = true;
    const program = gl.createProgram()!;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX_SOURCE);
    const fs = compile(gl.FRAGMENT_SHADER, fragmentSource(character, material));
    gl.linkProgram(program);
    const entry: Program = { program, uniforms: {} as Program["uniforms"], ready: false, failed: false };
    // Shaders are kept until the link is checked, for their logs.
    (entry as Program & { shaders?: WebGLShader[] }).shaders = [vs, fs];
    this.programs.set(key, entry);
    return entry;
  }

  private isReady(p: Program): boolean {
    if (p.ready || p.failed) return p.ready;
    const gl = this.gl!;
    if (this.parallel && !gl.getProgramParameter(p.program, this.parallel.COMPLETION_STATUS_KHR)) return false;
    const shaders = (p as Program & { shaders?: WebGLShader[] }).shaders ?? [];
    if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
      p.failed = true;
      for (const s of shaders) {
        const log = gl.getShaderInfoLog(s);
        if (log) console.error("[mascot] shader:", log);
      }
      console.error("[mascot] link:", gl.getProgramInfoLog(p.program));
    } else {
      for (const name of UNIFORMS) p.uniforms[name] = gl.getUniformLocation(p.program, name);
      p.ready = true;
    }
    for (const s of shaders) gl.deleteShader(s);
    return p.ready;
  }

  private wake() {
    if (!this.raf && this.views.size) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    this.compiledThisFrame = false;
    if (document.hidden) return;
    const shown = [...this.views].filter((v) => v.visible && (!v.props.reduced || v.dirty));
    if (!shown.length) return;
    const gl = this.ensure();
    if (!gl) return;
    this.dark = isDark();
    if (now - this.pointerAt > POINTER_IDLE_MS && Number.isFinite(this.pointerAt)) {
      this.pointerAt = -Infinity;
      for (const v of this.views) v.motion.rest();
    }
    const due = shown.filter((v) => v.dirty || now - v.lastDraw >= 1000 / v.fps() - 4).sort((a, b) => a.lastDraw - b.lastDraw);
    for (const v of due) v.rect = v.canvas.getBoundingClientRect();
    const start = performance.now();
    let pending = false;
    for (const v of due) {
      if (v !== due[0] && performance.now() - start > FRAME_BUDGET_MS) break;
      const prog = this.program(v.key, v.props.character, v.props.material);
      if (!prog || !this.isReady(prog)) {
        if (!prog?.failed) pending = true;
        continue;
      }
      if (v.props.reduced) v.motion.settle(now);
      else {
        const dt = Number.isFinite(v.lastDraw) ? Math.min(0.05, Math.max(0.001, (now - v.lastDraw) / 1000)) : 1 / 60;
        v.motion.step(dt, now);
      }
      this.draw(gl, v, prog);
      v.lastDraw = now;
      v.dirty = false;
    }
    if (pending || shown.some((v) => !v.props.reduced || v.dirty)) this.raf = requestAnimationFrame(this.frame);
  };

  private draw(gl: WebGL2RenderingContext, v: View, p: Program) {
    const { pw: w, ph: h } = v;
    if (w > this.width || h > this.height) {
      this.width = Math.max(this.width, w);
      this.height = Math.max(this.height, h);
      this.canvas!.width = this.width;
      this.canvas!.height = this.height;
    }
    const m = v.motion;
    const now = performance.now();
    const mood = m.activeMood(now);
    const still = v.props.reduced;
    const breath = m.breath(still);
    const sy = Math.max(0.66, Math.min(1.38, 1 + m.squash.x + breath * 1.3));
    rotationMatrix(m.tilt.x, m.lookX.x, m.lookY.x, v.rot);
    const u = p.uniforms;
    gl.viewport(0, 0, w, h);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p.program);
    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, this.noise);
    gl.uniform1i(u.uNoiseTex, 0);
    gl.uniform2f(u.uResolution, w, h);
    gl.uniform1f(u.uTime, m.time);
    gl.uniform1i(u.uMood, MOOD_ID[mood]);
    gl.uniform1f(u.uMoodMix, m.moodMix);
    gl.uniform3fv(u.uBaseColor, v.base);
    gl.uniform3fv(u.uAccentColor, accentOf(v.base));
    gl.uniform3fv(u.uDarkColor, darkOf(v.base));
    gl.uniform3fv(u.uSecondColor, v.second);
    gl.uniform1f(u.uDarkBg, this.dark ? 1 : 0);
    gl.uniformMatrix3fv(u.uRotMat, false, v.rot);
    gl.uniform3f(u.uTransform, m.jumpY.x + breath - 0.05, 1 / sy, Math.sqrt(sy));
    gl.uniform2f(u.uLook, m.lookX.x, m.lookY.x);
    gl.uniform1f(u.uJumpY, m.jumpY.x);
    gl.uniform2f(u.uStretch, m.stretchX.x, m.stretchY.x);
    gl.uniform1f(u.uWobbleAmp, m.wobbleAmp);
    gl.uniform1f(u.uWobblePhase, m.wobblePhase);
    gl.uniform1f(u.uBlink, m.blink);
    gl.uniform1f(u.uPetHappy, m.petHappy);
    gl.uniform2f(u.uPetPos, m.petPos[0], m.petPos[1]);
    gl.uniform2f(u.uPetDir, m.petDir[0], m.petDir[1]);
    gl.uniform1f(u.uPetStrength, m.petStrength);
    gl.uniform1f(u.uAngryFlush, m.flush);
    gl.uniform1f(u.uWave, Math.max(0, Math.min(1, m.wave.x)));
    gl.uniform1f(u.uWaveSwing, still ? 0.6 : Math.sin(m.time * 7.5));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const ctx = v.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    // WebGL's origin is at the bottom left: the view sits at the bottom of the shared canvas.
    ctx.drawImage(this.canvas!, 0, this.height - h, w, h, 0, 0, w, h);
  }
}

let stage: Stage | null = null;
const getStage = () => (stage ??= new Stage());

/** Registers a mascot's canvas with the page's single stage. */
export function attachMascot(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void): ViewHandle {
  return getStage().attach(canvas, props, onFail);
}

/** A PNG of a mascot, `size` px square, rendered on the page's single context. */
export function renderMascotPng(props: Omit<ViewProps, "reduced" | "followPointer" | "interactive">, size: number): Promise<Blob | null> {
  return getStage().snapshot(props, size);
}
