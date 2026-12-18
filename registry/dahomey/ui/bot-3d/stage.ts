import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { brushedTexture, noiseTexture, shadowTexture, type SharedTextures } from "./materials";
import {
  BLINK_MS,
  HAPPY_MS,
  POINTER_IDLE_MS,
  TARGETS,
  blinkLids,
  fitLook,
  glide,
  happyAt,
  initialMotion,
  lookFor,
  lookKey,
  lookToward,
  nextBlinkMs,
  syntheticVoice,
  type Bot3DState,
  type BotLook,
  type Motion,
  type Vec2,
} from "./motion";
import { RIGS, type BotColors, type Rig } from "./rigs";

/**
 * One WebGL renderer for every bot on the page. Each bot owns a plain 2D canvas; the stage
 * renders the bot's own scene into a corner of its single offscreen WebGL canvas and copies
 * that corner into the bot's canvas. Browsers keep only ~16 live WebGL contexts: a page of
 * bots uses one. The renderer is created when the first bot scrolls into view, frames are
 * drawn only for bots on screen, small bots render at a lower resolution, without shadows
 * and at a lower frame rate, and the loop stops when nothing moves.
 */

/** Device pixels per CSS pixel, at most: large bots, and small ones (under `SMALL_PX`). */
export const MAX_PIXEL_RATIO = 2;
export const SMALL_PIXEL_RATIO = 1.5;
/** Under this CSS size a bot is small: no shadows, a lighter orb, fewer frames. */
export const SMALL_PX = 120;
/** Frame caps: busy (a state, hover, a click, the gaze moving) and at rest; small bots get less. */
export const FPS = { busy: 60, rest: 30, smallBusy: 30, smallRest: 20 } as const;
const VOICE_TAU_MS = 60;
/** Time a frame may spend drawing bots; the rest wait for the next frame, oldest first. */
export const FRAME_BUDGET_MS = 10;
/** On a software renderer (no GPU) every bot takes the light path at a low frame rate. */
const SOFT_FPS = 12;

export interface ViewProps {
  look: BotLook;
  state: Bot3DState;
  /** The bot's colours (CSS, any syntax the canvas understands), read again on theme changes. */
  colors: () => { primary: string; second: string; third: string };
  /** Live audio level 0..1 while speaking or listening; a made-up voice when absent. */
  level?: () => number | undefined;
  followPointer: boolean;
  /** One still frame, no loop. */
  reduced: boolean;
}

export interface ViewHandle {
  update(props: Partial<ViewProps>): void;
  /** Pointer over the bot. */
  hover(on: boolean): void;
  /** A click: happy eyes and a hop. */
  poke(): void;
  /** Reads the colours again (props changed). */
  recolor(): void;
  /** Re-reads the size of the canvas (CSS pixels). */
  resize(): void;
  detach(): void;
}

interface Pointer {
  x: number;
  y: number;
  at: number;
}

class View {
  rig: Rig | null = null;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  key: THREE.DirectionalLight | null = null;
  shadow: THREE.Mesh | null = null;
  ctx: CanvasRenderingContext2D | null;
  visible = false;
  dirty = true;
  /** CSS and device-pixel size of the canvas. */
  css = 0;
  pw = 0;
  ph = 0;
  rect: DOMRect | null = null;
  motion: Motion = initialMotion();
  t = 0;
  voice = 0;
  hovered = false;
  pokeAt = -Infinity;
  blinkAt = -Infinity;
  nextBlink = 0;
  doubleBlink = false;
  lastDraw = -Infinity;
  builtKey = "";
  builtSmall = false;

  constructor(
    readonly canvas: HTMLCanvasElement,
    public props: ViewProps,
    readonly onFail: () => void,
  ) {
    this.ctx = canvas.getContext("2d");
    this.nextBlink = performance.now() + nextBlinkMs(Math.random);
  }

  /** Set by the stage when WebGL runs without a GPU. */
  static soft = false;

  get small() {
    return View.soft || (this.css > 0 && this.css < SMALL_PX);
  }

  /** Builds the rig and its scene when first on screen, and again when the look or size class changes. */
  build(textures: SharedTextures, env: THREE.Texture) {
    const key = lookKey(this.props.look);
    if (this.rig && key === this.builtKey && this.small === this.builtSmall) return;
    this.teardown();
    this.builtKey = key;
    this.builtSmall = this.small;
    const look = fitLook(this.props.look);
    const rig = RIGS[look.kind](textures, look, this.small ? "low" : "high");
    this.rig = rig;
    const s = (this.scene = new THREE.Scene());
    s.environment = env;
    s.environmentIntensity = 0.75;
    const key2 = new THREE.DirectionalLight(0xffffff, 2.2);
    key2.position.set(-3, 4, 4);
    // Soft self-shadows (ears, antennas, pods shade the body), on bots large enough to show them.
    key2.castShadow = !this.small;
    key2.shadow.mapSize.set(1024, 1024);
    key2.shadow.radius = 5;
    key2.shadow.bias = -0.0004;
    key2.shadow.normalBias = 0.02;
    const sc = key2.shadow.camera;
    sc.left = sc.bottom = -rig.radius * 1.3;
    sc.right = sc.top = rig.radius * 1.3;
    sc.near = 1;
    sc.far = 14;
    rig.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      const mat = mesh.material as THREE.Material | undefined;
      if (mesh.isMesh && mat?.type === "MeshPhysicalMaterial" && !mat.transparent && !mesh.userData.noShadow)
        mesh.castShadow = mesh.receiveShadow = true;
    });
    this.key = key2;
    const rim = new THREE.DirectionalLight(0xffffff, 1.5);
    rim.position.set(3.5, 1.5, -4);
    const fill = new THREE.HemisphereLight(0xdfe6f0, 0x2a2622, 0.35);
    s.add(key2, rim, fill, rig.root);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: textures.shadow, transparent: true, depthWrite: false, toneMapped: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = rig.floorY ?? rig.centerY - rig.radius * 0.86;
    shadow.renderOrder = -1;
    s.add(shadow);
    this.shadow = shadow;
    // Framing: the rig's sphere fills the view, seen a little from above.
    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const dist = rig.radius / Math.sin(fov / 2);
    this.camera.position.set(0, rig.centerY + dist * 0.2, dist);
    this.camera.lookAt(0, rig.centerY, 0);
    this.readColors();
  }

  readColors() {
    if (!this.rig) return;
    const css = this.props.colors();
    const c: BotColors = {
      primary: new THREE.Color().setStyle(css.primary || "#c4521a"),
      second: new THREE.Color().setStyle(css.second || "#6f60e6"),
      third: new THREE.Color().setStyle(css.third || css.second || "#6f60e6"),
    };
    this.rig.setColors(c);
    const dark = document.documentElement.dataset.theme !== "light" && !document.documentElement.classList.contains("light");
    const m = this.shadow?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = dark ? 0.7 : 0.32;
    this.dirty = true;
  }

  /** True while the bot needs frames. */
  get live() {
    return !this.props.reduced;
  }

  /** Frames per second this bot needs now. */
  fps(now: number, pointer: Pointer) {
    const busy =
      this.props.state !== "idle" ||
      this.hovered ||
      now - this.pokeAt < HAPPY_MS ||
      (this.props.followPointer && now - pointer.at < POINTER_IDLE_MS + 600);
    if (View.soft) return SOFT_FPS;
    if (this.small) return busy ? FPS.smallBusy : FPS.smallRest;
    return busy ? FPS.busy : FPS.rest;
  }

  step(now: number, dtMs: number, pointer: Pointer) {
    const rig = this.rig;
    if (!rig) return;
    const { state, reduced, followPointer, level } = this.props;
    const dt = dtMs / 1000;
    let lids = 1;
    let happy = 0;
    let hop = 0;
    let squash = 0;
    if (reduced) {
      // A still frame of the state, settled.
      const target = TARGETS[state];
      this.motion = { ...this.motion, ...target, look: [...(target.look ?? [0, 0])] as [number, number], hover: 0 };
      this.voice = state === "speaking" ? 0.6 : state === "listening" ? 0.4 : 0;
    } else {
      this.t += dt;
      let look: Vec2 = [0, 0];
      if (followPointer && pointer.at > now - POINTER_IDLE_MS && this.rect) {
        const r = this.rect;
        look = lookToward(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2), Math.max(260, r.width * 2.4));
      }
      this.motion = glide(this.motion, TARGETS[state], lookFor(state, look), this.hovered ? 1 : 0, dtMs);
      const heard = state === "speaking" || state === "listening" ? (level?.() ?? syntheticVoice(state, this.t)) : 0;
      this.voice += (Math.min(1, Math.max(0, heard)) - this.voice) * (1 - Math.exp(-dtMs / VOICE_TAU_MS));
      // Blinks, now and then a double one.
      if (now >= this.nextBlink) {
        this.blinkAt = now;
        this.doubleBlink = Math.random() < 0.2;
        this.nextBlink = now + nextBlinkMs(Math.random);
      }
      lids = Math.min(blinkLids(now - this.blinkAt), this.doubleBlink ? blinkLids(now - this.blinkAt - BLINK_MS - 70) : 1);
      const h = happyAt(now - this.pokeAt);
      happy = h.happy;
      hop = h.hop;
      squash = h.squash;
    }
    const m = this.motion;
    const float = reduced ? 0 : (Math.sin(this.t * 1.25) * 0.055 + Math.sin(this.t * 0.53) * 0.02) * (rig.float ?? 1);
    const breathe = reduced ? 0 : Math.sin(this.t * 1.6) * 0.01;
    const lift = float + hop;
    rig.root.position.y = lift;
    const grow = 1 + m.hover * 0.035;
    const side = grow * (1 - squash * 0.6 - breathe * 0.4);
    rig.root.scale.set(side, grow * (1 + squash + breathe), side);
    if (this.shadow) {
      const s = rig.radius * 1.5 * (1 - lift * 0.5);
      this.shadow.scale.set(s, s * 0.42, 1);
    }
    rig.update({ t: this.t, dt, m, open: m.open * lids, happy, voice: this.voice });
  }

  private teardown() {
    this.rig?.dispose();
    if (this.shadow) {
      this.shadow.geometry.dispose();
      (this.shadow.material as THREE.Material).dispose();
    }
    this.rig = null;
    this.shadow = null;
    this.key?.shadow.dispose();
    this.key = null;
  }

  dispose() {
    this.teardown();
  }
}

class Stage {
  private renderer: THREE.WebGLRenderer | null = null;
  private textures: SharedTextures | null = null;
  private env: THREE.Texture | null = null;
  private failed = false;
  private views = new Set<View>();
  private io: IntersectionObserver | null = null;
  private theme: MutationObserver | null = null;
  private raf = 0;
  private pointer: Pointer = { x: 0, y: 0, at: -Infinity };
  private width = 0;
  private height = 0;

  attach(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void): ViewHandle {
    const view = new View(canvas, props, onFail);
    if (this.failed) queueMicrotask(onFail);
    if (this.views.size === 0) this.listen();
    this.views.add(view);
    this.measure(view);
    if (this.io) this.io.observe(canvas);
    else view.visible = true;
    this.wake();
    return {
      update: (next) => {
        view.props = { ...view.props, ...next };
        if (next.state || next.look) view.lastDraw = -Infinity;
        view.dirty = true;
        this.wake();
      },
      hover: (on) => {
        view.hovered = on;
        this.wake();
      },
      poke: () => {
        view.pokeAt = performance.now();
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
      detach: () => {
        this.io?.unobserve(canvas);
        view.dispose();
        this.views.delete(view);
        if (this.views.size === 0) this.release();
      },
    };
  }

  /**
   * A PNG of a bot, `size` pixels square, rendered from its 3D scene as a still frame of
   * `state` (transparent background). `null` without WebGL.
   */
  async snapshot(props: Omit<ViewProps, "reduced" | "followPointer">, size: number): Promise<Blob | null> {
    const r = this.ensure();
    if (!r || !this.textures || !this.env) return null;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const view = new View(canvas, { ...props, reduced: true, followPointer: false }, () => undefined);
    view.css = size;
    view.pw = view.ph = size;
    view.camera.aspect = 1;
    view.camera.updateProjectionMatrix();
    view.build(this.textures, this.env);
    view.step(performance.now(), 0, this.pointer);
    this.draw(r, view);
    view.dispose();
    if (this.views.size === 0) this.release();
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
  }

  private measure(view: View) {
    const r = view.canvas.getBoundingClientRect();
    view.css = Math.max(r.width, r.height);
    const ratio = View.soft ? 1 : Math.min(window.devicePixelRatio || 1, view.small ? SMALL_PIXEL_RATIO : MAX_PIXEL_RATIO);
    const w = Math.max(1, Math.round(r.width * ratio));
    const h = Math.max(1, Math.round(r.height * ratio));
    if (w !== view.pw || h !== view.ph) {
      view.pw = view.canvas.width = w;
      view.ph = view.canvas.height = h;
      view.camera.aspect = w / h;
      view.camera.updateProjectionMatrix();
      view.dirty = true;
    }
  }

  private onPointer = (e: PointerEvent) => {
    this.pointer = { x: e.clientX, y: e.clientY, at: performance.now() };
    this.wake();
  };
  private onLeave = () => {
    this.pointer = { ...this.pointer, at: -Infinity };
    this.wake();
  };
  private onVisibility = () => this.wake();

  private listen() {
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    document.addEventListener("visibilitychange", this.onVisibility);
    if (typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            for (const v of this.views)
              if (v.canvas === e.target) {
                v.visible = e.isIntersecting;
                v.dirty = true;
              }
          this.wake();
        },
        { rootMargin: "120px" },
      );
    }
    // Theme changes (mode, preset, custom colours) recolour every bot.
    if (typeof MutationObserver === "function") {
      this.theme = new MutationObserver(() => {
        for (const v of this.views) v.readColors();
        this.wake();
      });
      this.theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-preset"] });
    }
  }

  /** The last bot left: listeners, renderer and textures go. */
  private release() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    window.removeEventListener("pointermove", this.onPointer);
    document.documentElement.removeEventListener("pointerleave", this.onLeave);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.io?.disconnect();
    this.io = null;
    this.theme?.disconnect();
    this.theme = null;
    this.textures?.noise.dispose();
    this.textures?.brushed.dispose();
    this.textures?.shadow.dispose();
    this.textures = null;
    this.env?.dispose();
    this.env = null;
    if (this.renderer) {
      const gl = this.renderer.getContext();
      this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost);
      this.renderer.dispose();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    this.renderer = null;
    this.width = this.height = 0;
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.fail();
  };

  private fail() {
    this.failed = true;
    for (const v of this.views) v.onFail();
  }

  /** The renderer, created on the first frame a bot is on screen; `null` without WebGL2. */
  private ensure(): THREE.WebGLRenderer | null {
    if (this.renderer) return this.renderer;
    if (this.failed) return null;
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl2");
      const r = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true, premultipliedAlpha: true });
      r.setPixelRatio(1);
      r.toneMapping = THREE.NeutralToneMapping;
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.setClearColor(0x000000, 0);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFShadowMap;
      canvas.addEventListener("webglcontextlost", this.onLost);
      // Without a GPU (SwiftShader, llvmpipe…) the light path keeps the page responsive.
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|software|basic render/i.test(name)) {
        View.soft = true;
        for (const v of this.views) this.measure(v);
      }
      const pmrem = new THREE.PMREMGenerator(r);
      this.env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
      pmrem.dispose();
      this.textures = { noise: noiseTexture(), brushed: brushedTexture(), shadow: shadowTexture() };
      this.renderer = r;
      return r;
    } catch {
      this.fail();
      return null;
    }
  }

  private wake() {
    if (!this.raf && this.views.size) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (document.hidden) return;
    const shown = [...this.views].filter((v) => v.visible && (v.live || v.dirty));
    if (!shown.length) return;
    const r = this.ensure();
    if (!r || !this.textures || !this.env) return;
    // Each bot at its own frame rate; a little slack so 60 Hz displays keep their cadence.
    // The longest-waiting bots go first, within the frame's budget: the page stays responsive.
    const due = shown
      .filter((v) => v.dirty || now - v.lastDraw >= 1000 / v.fps(now, this.pointer) - 4)
      .sort((a, b) => a.lastDraw - b.lastDraw);
    // Reads first (rects), then writes.
    for (const v of due) v.rect = v.canvas.getBoundingClientRect();
    const start = performance.now();
    for (const v of due) {
      if (v !== due[0] && performance.now() - start > FRAME_BUDGET_MS) break;
      const dt = Number.isFinite(v.lastDraw) ? Math.min(100, now - v.lastDraw) : 0;
      v.build(this.textures, this.env);
      v.step(now, dt, this.pointer);
      this.draw(r, v);
      v.lastDraw = now;
      v.dirty = false;
    }
    if (shown.some((v) => v.live || v.dirty)) this.raf = requestAnimationFrame(this.frame);
  };

  private draw(r: THREE.WebGLRenderer, v: View) {
    const { pw: w, ph: h } = v;
    if (w > this.width || h > this.height) {
      this.width = Math.max(this.width, w);
      this.height = Math.max(this.height, h);
      r.setSize(this.width, this.height, false);
    }
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.setScissorTest(true);
    r.clear();
    r.render(v.scene, v.camera);
    const ctx = v.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    // WebGL's origin is at the bottom left: the view sits at the bottom of the shared canvas.
    ctx.drawImage(r.domElement, 0, this.height - h, w, h, 0, 0, w, h);
  }
}

let stage: Stage | null = null;
const getStage = () => (stage ??= new Stage());

/** Registers a bot's canvas with the page's single stage. */
export function attachBot(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void): ViewHandle {
  return getStage().attach(canvas, props, onFail);
}

/** A PNG of a bot rendered from its 3D scene, `size` px square, on the page's single renderer. */
export function renderBotPng(props: Omit<ViewProps, "reduced" | "followPointer">, size: number): Promise<Blob | null> {
  return getStage().snapshot(props, size);
}
