import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

import { createModelCache, type ModelCache } from "./loader";
import { applyLook, prepareLook, shadowTexture, type LookState, type Palette } from "./materials";
import {
  approach,
  coast,
  drag,
  idleSway,
  initialSpin,
  pulseAt,
  readPart,
  restingYaw,
  settled,
  tiltToward,
  type Model3DPreset,
  type PartSpec,
  type Spin,
} from "./motion";

/**
 * One WebGL renderer for every 3D model on the page (the Bot 3D approach). Each model owns a
 * plain 2D canvas; the stage renders the model's scene into a corner of its one offscreen
 * WebGL canvas and copies that corner over. Browsers keep only ~16 live WebGL contexts: a page
 * of models uses one. The renderer is created when the first model is on screen, frames are
 * drawn only for models on screen and only while something moves, at most within a frame
 * budget, and everything is released when the last model leaves.
 */

export const MAX_PIXEL_RATIO = 2;
export const SMALL_PX = 160;
/** Frame caps: a model being touched, one at rest, and the priority view (a detail panel) always. */
export const FPS = { busy: 60, rest: 24, small: 20, priority: 60 } as const;
/** On a software renderer (no GPU): the priority view, and others while touched. */
export const SOFT_FPS = 15;
/** Time a frame may spend on models other than the priority ones, and how many of them at most. */
export const FRAME_BUDGET_MS = 12;
export const MAX_VIEWS_PER_FRAME = 12;
/** Models loading at once; the closest to the top of the screen first. */
export const LOAD_CONCURRENCY = 4;
/** How far below the screen a model starts loading (it animates only on screen). */
const PRELOAD_MARGIN = "900px 0px";
/** The view, shared with three/lib/dh3d.py: degrees above the horizon, field of view, margin. */
export const ELEVATION_DEG = 16;
export const FOV_DEG = 30;
export const FRAME_MARGIN = 1.22;
/** A tap on a touch screen plays the hover gesture this long. */
const TAP_MS = 1600;
/** A beating part (`pulse`) beats again this often while hovered. */
const PULSE_EVERY_MS = 1100;

export interface ViewProps {
  src: string;
  preset: Model3DPreset;
  /** The theme's colours (CSS), read again on theme changes. */
  colors: () => { primary: string; brand2: string; brand3: string };
  /** One still frame, no loop. */
  reduced: boolean;
  /** Turn and tilt with the pointer. */
  interactive: boolean;
  /** Extra turn (radians) added to the model's resting turn. */
  yaw: number;
  /** Drawn first on every frame, whatever else is on screen (a detail view). */
  priority?: boolean;
  /** Keeps its last frame and draws nothing (hidden under a dialog). */
  paused?: boolean;
  /** Device pixels per CSS pixel, at most (2 by default). */
  maxPixelRatio?: number;
  /** Real shadows of the parts on each other (the contact shadow stays). Default true. */
  shadows?: boolean;
}

export interface ViewHandle {
  update(props: Partial<ViewProps>): void;
  /** Pointer over the model (or keyboard focus): its hover gesture plays. */
  hover(on: boolean): void;
  /** Pointer position relative to the canvas centre, ±1 at its edges; null when away. */
  pointer(at: readonly [number, number] | null): void;
  /** A drag of `dx` CSS pixels; `end` releases it (the turn coasts on). */
  drag(dx: number): void;
  dragEnd(): void;
  /** A tap: the hover gesture plays for a moment. */
  tap(): void;
  /** Turns by `rad` with a little speed (keyboard). */
  nudge(rad: number): void;
  recolor(): void;
  resize(): void;
  detach(): void;
}

interface LivePart {
  node: THREE.Object3D;
  spec: PartSpec;
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: THREE.Vector3;
  spinAngle: number;
  idleAngle: number;
}

// Meshopt decodes these small models (20-190 KB) in a few milliseconds on the main thread:
// faster to a first frame than starting decoder workers.
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const models: ModelCache = createModelCache((url) => loader.loadAsync(url).then((gltf) => ({ scene: gltf.scene })));

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _axis = new THREE.Vector3();

class View {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(FOV_DEG, 1, 0.1, 50);
  pivot = new THREE.Group();
  model: THREE.Object3D | null = null;
  look: LookState | null = null;
  parts: LivePart[] = [];
  shadow: THREE.Mesh | null = null;
  key: THREE.DirectionalLight;
  ctx: CanvasRenderingContext2D | null;
  visible = false;
  /** Near the screen: its model may load. */
  near = false;
  /** Frames drawn, written on the canvas as data-frames (tests, diagnostics). */
  frames = 0;
  dirty = true;
  loading = false;
  queued = false;
  builtSrc = "";
  builtSmall = false;
  css = 0;
  pw = 0;
  ph = 0;
  yaw0 = 0;
  spin: Spin = initialSpin();
  t = 0;
  hoverOn = false;
  hoverP = 0;
  hoverAt = -Infinity;
  tapUntil = -Infinity;
  dragging = false;
  lastDragAt = 0;
  pointerAt: readonly [number, number] | null = null;
  lookP: [number, number] = [0, 0];
  lastDraw = -Infinity;
  presetKey = "";

  constructor(
    readonly canvas: HTMLCanvasElement,
    public props: ViewProps,
    readonly onFail: () => void,
    readonly onReady: () => void,
  ) {
    this.ctx = canvas.getContext("2d");
    const s = this.scene;
    s.add(this.pivot);
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(-3.2, 4.2, 3.4);
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 6;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.025;
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -1.35;
    sc.right = sc.top = 1.35;
    sc.near = 1;
    sc.far = 14;
    this.key = key;
    const rim = new THREE.DirectionalLight(0xffffff, 1.35);
    rim.position.set(2.6, 2.2, -4);
    const fill = new THREE.DirectionalLight(0xffffff, 0.45);
    fill.position.set(4, 0.8, 2.4);
    s.add(key, rim, fill, new THREE.HemisphereLight(0xeef1f6, 0x2b2824, 0.3));
    const e = THREE.MathUtils.degToRad(ELEVATION_DEG);
    const dist = (1 / Math.sin(THREE.MathUtils.degToRad(FOV_DEG / 2))) * FRAME_MARGIN;
    this.camera.position.set(0, dist * Math.sin(e), dist * Math.cos(e));
    this.camera.lookAt(0, 0, 0);
  }

  static soft = false;

  get small() {
    return (View.soft && !this.props.priority) || (this.css > 0 && this.css < SMALL_PX);
  }

  get busy() {
    const now = performance.now();
    return this.dragging || this.hoverOn || now < this.tapUntil || Math.abs(this.hoverP - this.hoverTarget(now)) > 0.002 || !settled(this.spin) || this.pointerAt !== null;
  }

  hoverTarget(now: number) {
    return this.hoverOn || now < this.tapUntil ? 1 : 0;
  }

  /** Builds the scene once its model is loaded; true when it waits for the model. */
  load(shadowTex: THREE.Texture): boolean {
    const src = this.props.src;
    if (this.builtSrc === src && this.small === this.builtSmall && this.shadowsBuilt === this.wantsShadows) return false;
    const ready = models.peek(src);
    if (ready) {
      this.build(ready.scene, shadowTex);
      return false;
    }
    return true;
  }

  /** Fetches the model (called by the stage's load queue). */
  fetch(): Promise<unknown> {
    this.loading = true;
    return models.get(this.props.src).then(
      () => {
        this.loading = false;
        this.dirty = true;
        this.onReady();
      },
      () => {
        this.loading = false;
        this.onFail();
      },
    );
  }

  shadowsBuilt = true;
  get wantsShadows() {
    return this.props.shadows !== false && !this.small;
  }

  private build(source: THREE.Object3D, shadowTex: THREE.Texture) {
    this.teardown();
    this.builtSrc = this.props.src;
    this.builtSmall = this.small;
    this.shadowsBuilt = this.wantsShadows;
    const model = source.clone(true);
    this.yaw0 = restingYaw(source.children[0]?.userData ?? source.userData);
    this.look = prepareLook(model);
    this.presetKey = "";
    const cast = this.wantsShadows;
    this.key.castShadow = cast;
    model.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const clear = !mats.some((m) => (m as THREE.MeshPhysicalMaterial).transmission > 0);
        mesh.castShadow = cast && clear;
        mesh.receiveShadow = cast;
      }
      const spec = readPart(o.userData);
      if (spec) this.parts.push({ node: o, spec, pos: o.position.clone(), quat: o.quaternion.clone(), scale: o.scale.clone(), spinAngle: 0, idleAngle: 0 });
    });
    this.pivot.add(model);
    this.model = model;
    // The contact shadow sits under the model's lowest point.
    const box = new THREE.Box3().setFromObject(model);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = box.min.y - 0.005;
    const w = Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
    shadow.scale.set(w * 1.35, w * 1.1, 1);
    shadow.renderOrder = -1;
    this.scene.add(shadow);
    this.shadow = shadow;
    this.readColors();
    this.dirty = true;
    // Ready whether the model was fetched for this view or already loaded by another one
    // (a card opening its detail view): the canvas shows, the picture goes.
    this.onReady();
  }

  readColors() {
    if (!this.look) return;
    const css = this.props.colors();
    const palette: Palette = {
      primary: new THREE.Color().setStyle(css.primary || "#c4521a"),
      brand2: new THREE.Color().setStyle(css.brand2 || "#6f60e6"),
      brand3: new THREE.Color().setStyle(css.brand3 || css.brand2 || "#3d9a8b"),
    };
    applyLook(this.look, palette, this.props.preset);
    this.presetKey = this.props.preset;
    const dark = document.documentElement.classList.contains("dark") || (document.documentElement.dataset.theme !== "light" && !document.documentElement.classList.contains("light"));
    const m = this.shadow?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity = dark ? 0.62 : 0.26;
    this.dirty = true;
  }

  fps() {
    if (View.soft) return SOFT_FPS;
    if (this.props.priority) return FPS.priority;
    if (this.busy) return FPS.busy;
    return this.small ? FPS.small : FPS.rest;
  }

  /**
   * Animates on its own. Any GPU-backed WebGL animates; on a real software renderer (SwiftShader,
   * llvmpipe) only the priority view does, the others are a still frame that the pointer wakes.
   */
  get live() {
    return !this.props.reduced && !this.props.paused && (!View.soft || !!this.props.priority);
  }

  step(now: number, dtMs: number) {
    if (!this.model) return;
    const { reduced } = this.props;
    const dt = dtMs / 1000;
    if (this.presetKey !== this.props.preset) this.readColors();
    const target = this.hoverTarget(now);
    this.hoverP = reduced ? target : approach(this.hoverP, target, dtMs, 170);
    if (!reduced) this.t += dt;
    let spin = this.spin;
    if (!this.dragging) spin = coast(spin, dtMs);
    spin = tiltToward(spin, this.props.interactive && !reduced ? this.pointerAt : null, reduced ? 1e6 : dtMs);
    this.spin = spin;
    const sway = reduced ? 0 : idleSway(this.t) * (1 - this.hoverP * 0.6);
    this.pivot.rotation.set(spin.tiltX, this.yaw0 + this.props.yaw + spin.yaw + sway + spin.tiltY, 0, "YXZ");
    const lookTarget: [number, number] = this.pointerAt && !reduced ? [this.pointerAt[0], -this.pointerAt[1]] : [0, 0];
    this.lookP = [approach(this.lookP[0], lookTarget[0], dtMs, 140), approach(this.lookP[1], lookTarget[1], dtMs, 140)];
    const e = this.hoverP * this.hoverP * (3 - 2 * this.hoverP);
    for (const p of this.parts) this.pose(p, e, now, dt, reduced);
    // The root's inverse lets procedural surfaces stay put while the model turns.
    this.model.updateMatrixWorld(true);
    if (this.look) this.look.rootInverse.copy(this.model.matrixWorld).invert();
  }

  private pose(p: LivePart, e: number, now: number, dt: number, reduced: boolean) {
    const { node, spec } = p;
    node.position.copy(p.pos);
    node.quaternion.copy(p.quat);
    node.scale.copy(p.scale);
    const idle = spec.idle;
    if (idle && !reduced) {
      _axis.set(...idle.axis);
      const w = this.t * idle.speed;
      if (idle.kind === "spin") {
        p.idleAngle = w * Math.PI * 2 * 0.25;
        node.quaternion.multiply(_q.setFromAxisAngle(_axis, p.idleAngle));
      } else if (idle.kind === "float") node.position.addScaledVector(_axis, Math.sin(w * 1.4) * (idle.amount || 0.03));
      else if (idle.kind === "sway") node.quaternion.multiply(_q.setFromAxisAngle(_axis, Math.sin(w * 1.2) * (idle.amount || 0.08)));
      else if (idle.kind === "blink") {
        const phase = (w % 4) / 4;
        const k = phase > 0.96 ? 1 - Math.sin(((phase - 0.96) / 0.04) * Math.PI) * 0.9 : 1;
        node.scale.y *= k;
      }
    }
    const h = spec.hover;
    if (h) {
      _axis.set(...h.axis);
      switch (h.kind) {
        case "rotate":
          node.quaternion.multiply(_q2.setFromAxisAngle(_axis, h.amount * e));
          break;
        case "translate":
          node.position.addScaledVector(_axis, h.amount * e);
          break;
        case "scale":
          node.scale.multiply(_v.set(1 + h.axis[0] * h.amount * e, 1 + h.axis[1] * h.amount * e, 1 + h.axis[2] * h.amount * e));
          break;
        case "spin":
          p.spinAngle += h.amount * dt * e;
          node.quaternion.multiply(_q2.setFromAxisAngle(_axis, p.spinAngle));
          break;
        case "pulse": {
          const on = this.hoverOn || now < this.tapUntil;
          const since = on ? (now - this.hoverAt) % PULSE_EVERY_MS : now - this.hoverAt;
          const k = reduced ? 0 : pulseAt(since, h.amount);
          node.scale.multiply(_v.set(1 + h.axis[0] * k - Math.abs(h.axis[1]) * k * 0.35, 1 + h.axis[1] * k, 1 + h.axis[2] * k - Math.abs(h.axis[1]) * k * 0.35));
          break;
        }
      }
    }
    if (spec.look) node.position.add(_v.set(this.lookP[0] * spec.look, this.lookP[1] * spec.look * 0.7, 0));
  }

  /** True while the pulse of a struck part still rings. */
  ringing(now: number) {
    return this.parts.some((p) => p.spec.hover?.kind === "pulse") && now - this.hoverAt < 1500;
  }

  teardown() {
    if (this.model) {
      this.pivot.remove(this.model);
      for (const m of this.look?.materials ?? []) m.mat.dispose();
    }
    if (this.shadow) {
      this.scene.remove(this.shadow);
      this.shadow.geometry.dispose();
      (this.shadow.material as THREE.Material).dispose();
    }
    this.model = null;
    this.look = null;
    this.shadow = null;
    this.parts = [];
    this.builtSrc = "";
  }
}

class Stage {
  private renderer: THREE.WebGLRenderer | null = null;
  private env: THREE.Texture | null = null;
  private shadowTex: THREE.Texture | null = null;
  private failed = false;
  private views = new Set<View>();
  private io: IntersectionObserver | null = null;
  private nearIo: IntersectionObserver | null = null;
  private queue: View[] = [];
  private active = 0;
  private theme: MutationObserver | null = null;
  private raf = 0;
  private width = 0;
  private height = 0;

  attach(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void, onReady: () => void): ViewHandle {
    const view = new View(canvas, props, onFail, onReady);
    if (this.failed) queueMicrotask(onFail);
    if (this.views.size === 0) this.listen();
    this.views.add(view);
    this.measure(view);
    if (this.io && this.nearIo) {
      this.io.observe(canvas);
      this.nearIo.observe(canvas);
    } else view.visible = view.near = true;
    this.wake();
    const wake = () => {
      view.dirty = true;
      this.wake();
    };
    return {
      update: (next) => {
        const srcChanged = next.src !== undefined && next.src !== view.props.src;
        const ratioChanged = next.maxPixelRatio !== undefined && next.maxPixelRatio !== view.props.maxPixelRatio;
        view.props = { ...view.props, ...next };
        if (srcChanged) view.teardown();
        if (ratioChanged) this.measure(view);
        // A view that becomes the priority one (or changes source) loads first.
        if (srcChanged || next.priority) this.enqueue(view);
        wake();
      },
      hover: (on) => {
        if (on && !view.hoverOn) view.hoverAt = performance.now();
        view.hoverOn = on;
        wake();
      },
      pointer: (at) => {
        view.pointerAt = at;
        wake();
      },
      drag: (dx) => {
        const now = performance.now();
        view.spin = drag(view.spin, dx, view.dragging ? now - view.lastDragAt : 0);
        view.dragging = true;
        view.lastDragAt = now;
        wake();
      },
      dragEnd: () => {
        // A pause before release means no throw.
        if (performance.now() - view.lastDragAt > 90) view.spin = { ...view.spin, vyaw: 0 };
        view.dragging = false;
        wake();
      },
      tap: () => {
        const now = performance.now();
        view.hoverAt = now;
        view.tapUntil = now + TAP_MS;
        wake();
      },
      nudge: (rad) => {
        view.spin = { ...view.spin, vyaw: view.spin.vyaw + rad * 6 };
        wake();
      },
      recolor: () => {
        view.readColors();
        this.wake();
      },
      resize: () => {
        this.measure(view);
        wake();
      },
      detach: () => {
        this.io?.unobserve(canvas);
        this.nearIo?.unobserve(canvas);
        this.queue = this.queue.filter((q) => q !== view);
        view.teardown();
        this.views.delete(view);
        if (this.views.size === 0) this.release();
      },
    };
  }

  /** A PNG of a model, `size` px square, transparent, rendered at rest. `null` without WebGL. */
  async snapshot(props: Omit<ViewProps, "reduced" | "interactive">, size: number): Promise<Blob | null> {
    const r = this.ensure();
    if (!r || !this.shadowTex) return null;
    await models.get(props.src);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const view = new View(canvas, { ...props, reduced: true, interactive: false }, () => undefined, () => undefined);
    view.css = size;
    view.pw = view.ph = size;
    view.camera.aspect = 1;
    view.camera.updateProjectionMatrix();
    view.load(this.shadowTex);
    view.step(performance.now(), 0);
    this.draw(r, view);
    view.teardown();
    if (this.views.size === 0) this.release();
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
  }

  private measure(view: View) {
    const rect = view.canvas.getBoundingClientRect();
    view.css = Math.max(rect.width, rect.height);
    const cap = Math.min(MAX_PIXEL_RATIO, view.props.maxPixelRatio ?? MAX_PIXEL_RATIO);
    const ratio = View.soft ? 1 : Math.max(1, Math.min(window.devicePixelRatio || 1, cap));
    const w = Math.max(1, Math.round(rect.width * ratio));
    const h = Math.max(1, Math.round(rect.height * ratio));
    if (w !== view.pw || h !== view.ph) {
      view.pw = view.canvas.width = w;
      view.ph = view.canvas.height = h;
      view.camera.aspect = w / h;
      view.camera.updateProjectionMatrix();
      view.dirty = true;
    }
  }

  private onVisibility = () => this.wake();

  private listen() {
    document.addEventListener("visibilitychange", this.onVisibility);
    if (typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            for (const v of this.views)
              if (v.canvas === e.target) {
                // Only models actually on screen animate.
                v.visible = e.isIntersecting;
                v.dirty = true;
              }
          this.wake();
        },
        { rootMargin: "0px" },
      );
      // Models start loading a little before they scroll in, the closest first.
      this.nearIo = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            for (const v of this.views)
              if (v.canvas === e.target) {
                v.near = e.isIntersecting;
                if (v.near) this.enqueue(v);
              }
        },
        { rootMargin: PRELOAD_MARGIN },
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

  private release() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.io?.disconnect();
    this.io = null;
    this.nearIo?.disconnect();
    this.nearIo = null;
    this.queue = [];
    this.theme?.disconnect();
    this.theme = null;
    this.env?.dispose();
    this.env = null;
    this.shadowTex?.dispose();
    this.shadowTex = null;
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
      r.toneMappingExposure = 1;
      r.outputColorSpace = THREE.SRGBColorSpace;
      r.setClearColor(0x000000, 0);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFShadowMap;
      canvas.addEventListener("webglcontextlost", this.onLost);
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|software|basic render/i.test(name)) {
        View.soft = true;
        for (const v of this.views) this.measure(v);
      }
      const pmrem = new THREE.PMREMGenerator(r);
      this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
      this.shadowTex = shadowTexture();
      this.renderer = r;
      return r;
    } catch {
      this.fail();
      return null;
    }
  }

  /** Queues a view's model; loads run a few at a time, priority views then the closest to the top. */
  private enqueue(v: View) {
    if (v.queued || v.loading || models.peek(v.props.src)) {
      if (models.peek(v.props.src)) {
        v.dirty = true;
        this.wake();
      }
      return;
    }
    v.queued = true;
    this.queue.push(v);
    this.pump();
  }

  private pump() {
    if (!this.queue.length || this.active >= LOAD_CONCURRENCY) return;
    const top = (v: View) => (v.props.priority ? -1e9 : Math.abs(v.canvas.getBoundingClientRect().top));
    this.queue.sort((a, b) => top(a) - top(b));
    while (this.queue.length && this.active < LOAD_CONCURRENCY) {
      const v = this.queue.shift()!;
      v.queued = false;
      if (!this.views.has(v) || models.peek(v.props.src)) {
        v.dirty = true;
        continue;
      }
      this.active++;
      v.fetch().finally(() => {
        this.active--;
        this.pump();
        this.wake();
      });
    }
  }

  private wake() {
    if (!this.raf && this.views.size) this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (document.hidden) return;
    // Paused views (under a dialog) keep their last frame.
    const shown = [...this.views].filter((v) => v.visible && !v.props.paused);
    if (!shown.length) return;
    const r = this.ensure();
    if (!r || !this.env || !this.shadowTex) return;
    for (const v of shown) if (v.load(this.shadowTex)) this.enqueue(v);
    const ready = shown.filter((v) => v.model && (v.live || v.dirty || v.busy));
    const due = ready.filter((v) => v.dirty || now - v.lastDraw >= 1000 / v.fps() - 4);
    // The priority views draw on every frame they are due, outside the budget; the others take
    // turns, the longest-waiting first, within the frame's budget.
    const first = due.filter((v) => v.props.priority);
    const rest = due.filter((v) => !v.props.priority).sort((a, b) => a.lastDraw - b.lastDraw);
    for (const v of first) this.tick(r, v, now);
    const start = performance.now();
    let drawn = 0;
    for (const v of rest) {
      if (drawn > 0 && (performance.now() - start > FRAME_BUDGET_MS || drawn >= MAX_VIEWS_PER_FRAME)) break;
      this.tick(r, v, now);
      drawn++;
    }
    if (shown.some((v) => v.loading || v.queued || (v.model && (v.live || v.dirty || v.busy || v.ringing(now))))) this.raf = requestAnimationFrame(this.frame);
  };

  private tick(r: THREE.WebGLRenderer, v: View, now: number) {
    const dt = Number.isFinite(v.lastDraw) ? Math.min(100, now - v.lastDraw) : 0;
    v.step(now, dt);
    this.draw(r, v);
    v.lastDraw = now;
    v.dirty = false;
    v.frames++;
    // Read by tests and diagnostics: frames drawn, and the turn the visitor gave (degrees).
    v.canvas.dataset.frames = String(v.frames);
    v.canvas.dataset.turn = String(Math.round((v.spin.yaw * 180) / Math.PI));
  }

  private draw(r: THREE.WebGLRenderer, v: View) {
    const { pw: w, ph: h } = v;
    if (w > this.width || h > this.height) {
      this.width = Math.max(this.width, w);
      this.height = Math.max(this.height, h);
      r.setSize(this.width, this.height, false);
    }
    if (this.env) {
      v.scene.environment = this.env;
      v.scene.environmentIntensity = 0.85;
    }
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.setScissorTest(true);
    r.clear();
    r.render(v.scene, v.camera);
    const ctx = v.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(r.domElement, 0, this.height - h, w, h, 0, 0, w, h);
  }
}

let stage: Stage | null = null;
const getStage = () => (stage ??= new Stage());

/** Registers a model's canvas with the page's single stage. */
export function attachModel(canvas: HTMLCanvasElement, props: ViewProps, onFail: () => void, onReady: () => void): ViewHandle {
  return getStage().attach(canvas, props, onFail, onReady);
}

/** A PNG of a model rendered from its 3D scene, `size` px square, on the page's single renderer. */
export function renderModelPng(props: Omit<ViewProps, "reduced" | "interactive">, size: number): Promise<Blob | null> {
  return getStage().snapshot(props, size);
}
