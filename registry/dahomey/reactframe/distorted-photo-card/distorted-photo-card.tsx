"use client";

/**
 * Distorted Photo Card, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
/* eslint-disable @next/next/no-img-element -- Registry components work in any React app. */

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type DistortedPhotoTheme = "dark" | "light";

export interface DistortedPhotoCardProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title" | "children"> {
  image?: string;
  imageAlt?: string;
  title?: string;
  subtitle?: string;
  /** Small mono label top-left. */
  label?: string;
  href?: string;
  /** Lens radius as a fraction of the card height. */
  radius?: number;
  /** How strongly the lens magnifies, 0–1. */
  strength?: number;
  /** RGB split that follows fast pointer movement, 0–1. */
  aberration?: number;
  /** Rings rippling out from the lens. */
  ripples?: boolean;
  /** Show the hairline ring that follows the lens. */
  showRing?: boolean;
  /** Width / height of the card. */
  aspectRatio?: number;
  cornerRadius?: number;
  theme?: DistortedPhotoTheme;
}

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uHover;
uniform float uRadius;
uniform float uStrength;
uniform float uAberration;
uniform float uRipple;
uniform float uTime;
varying vec2 vUv;

// object-fit: cover, in texture space.
vec2 cover(vec2 uv) {
  vec2 s = uRes / uImg;
  float k = max(s.x, s.y);
  vec2 size = uImg * k;
  return (uv * uRes + (size - uRes) * 0.5) / size;
}

void main() {
  vec2 uv = vUv;
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 toMouse = uv - uMouse;
  float dist = length(toMouse * aspect);
  float lens = smoothstep(uRadius, 0.0, dist) * uHover;

  // Pull samples toward the lens centre (magnify), drag them against the pointer's motion, and add rings.
  vec2 p = uv - toMouse * lens * uStrength;
  p -= uVel * lens * 0.55;
  p += toMouse * sin(dist * 46.0 - uTime * 3.2) * 0.012 * lens * uRipple;

  float split = (length(uVel) * 0.9 + 0.0035) * lens * uAberration;
  vec2 dir = length(uVel) > 0.0001 ? normalize(uVel) : vec2(1.0, 0.0);
  float r = texture2D(uTex, cover(p + dir * split)).r;
  float g = texture2D(uTex, cover(p)).g;
  float b = texture2D(uTex, cover(p - dir * split)).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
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

function useReducedMotion() {
  return React.useSyncExternalStore(
    (callback) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", callback);
      return () => query.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

type Renderer = { draw: (time: number) => void; resize: () => void; dispose: () => void };

export function DistortedPhotoCard({
  image = "/demo-media/photos/cotonou-fleurs.webp",
  imageAlt = "",
  title = "Afterimage",
  subtitle = "Portrait study · 2026",
  label = "No. 01",
  href,
  radius = 0.32,
  strength = 0.42,
  aberration = 0.8,
  ripples = true,
  showRing = true,
  aspectRatio = 4 / 5,
  cornerRadius = 18,
  theme: themeProp,
  className,
  style,
  ...props
}: DistortedPhotoCardProps) {
  const theme = useMode(themeProp);
  const reduce = useReducedMotion();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const ringRef = React.useRef<HTMLDivElement>(null);
  const renderer = React.useRef<Renderer | null>(null);
  const failed = React.useRef(false);
  const raf = React.useRef(0);
  // Pointer state, all in 0..1 card space: target and smoothed position, velocity, and hover amount.
  const s = React.useRef({ tx: 0.5, ty: 0.5, x: 0.5, y: 0.5, vx: 0, vy: 0, hover: 0, target: 0, last: 0 });
  const [live, setLive] = React.useState(false);
  const settings = React.useRef({ radius, strength, aberration, ripples });
  React.useEffect(() => {
    settings.current = { radius, strength, aberration, ripples };
  }, [radius, strength, aberration, ripples]);

  // One frame of the smoothing + render loop. It stops itself once the lens has faded and the pointer is still.
  const loop = React.useCallback(() => {
    cancelAnimationFrame(raf.current);
    const tick = (now: number) => {
      const st = s.current;
      const dt = Math.min(0.05, st.last ? (now - st.last) / 1000 : 1 / 60);
      st.last = now;
      const follow = 1 - Math.exp(-dt * 14);
      const px = st.x;
      const py = st.y;
      st.x += (st.tx - st.x) * follow;
      st.y += (st.ty - st.y) * follow;
      // Velocity decays toward the latest movement, so a flick leaves a short, fading smear.
      const decay = 1 - Math.exp(-dt * 9);
      st.vx += ((st.x - px) * 4 - st.vx) * decay;
      st.vy += ((st.y - py) * 4 - st.vy) * decay;
      st.hover += (st.target - st.hover) * (1 - Math.exp(-dt * 7));
      renderer.current?.draw(now);
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${st.x * 100}%, ${st.y * 100}%)`;
        ringRef.current.style.opacity = String(st.hover);
      }
      const moving = Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) + Math.abs(st.vx) + Math.abs(st.vy) > 0.0005;
      const fading = Math.abs(st.target - st.hover) > 0.002;
      if (moving || fading || st.target > 0) raf.current = requestAnimationFrame(tick);
      else {
        st.hover = st.target;
        st.last = 0;
        renderer.current?.draw(now);
      }
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const setup = React.useCallback((): Renderer | null => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return null;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uni = { res: u("uRes"), img: u("uImg"), mouse: u("uMouse"), vel: u("uVel"), hover: u("uHover"), radius: u("uRadius"), strength: u("uStrength"), aberration: u("uAberration"), ripple: u("uRipple"), time: u("uTime") };

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    let imgSize: [number, number] | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        imgSize = [img.naturalWidth, img.naturalHeight];
        setLive(true);
        loop();
      } catch {
        // A cross-origin image without CORS headers can't be uploaded; the plain <img> stays.
        failed.current = true;
      }
    };
    img.onerror = () => {
      failed.current = true;
    };
    img.src = image;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(box.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(box.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const draw = (time: number) => {
      if (!imgSize) return;
      const st = s.current;
      const cfg = settings.current;
      gl.uniform2f(uni.res, canvas.width, canvas.height);
      gl.uniform2f(uni.img, imgSize[0], imgSize[1]);
      gl.uniform2f(uni.mouse, st.x, 1 - st.y);
      gl.uniform2f(uni.vel, st.vx, -st.vy);
      gl.uniform1f(uni.hover, st.hover);
      gl.uniform1f(uni.radius, cfg.radius);
      gl.uniform1f(uni.strength, cfg.strength);
      gl.uniform1f(uni.aberration, cfg.aberration);
      gl.uniform1f(uni.ripple, cfg.ripples ? 1 : 0);
      gl.uniform1f(uni.time, time / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    canvas.addEventListener("webglcontextlost", () => {
      failed.current = true;
      setLive(false);
    });

    return {
      draw,
      resize,
      dispose: () => {
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      },
    };
  }, [image, loop]);


  React.useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      renderer.current?.resize();
      renderer.current?.draw(performance.now());
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf.current);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, []);

  // The WebGL context is only created on first interaction, so a page full of cards doesn't use up contexts.
  const activate = () => {
    if (reduce || failed.current) return false;
    if (!renderer.current) {
      renderer.current = setup();
      if (!renderer.current) {
        failed.current = true;
        return false;
      }
    }
    return true;
  };

  const point = (event: React.PointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const st = s.current;
    st.tx = (event.clientX - rect.left) / rect.width;
    st.ty = (event.clientY - rect.top) / rect.height;
  };

  const enter = (event: React.PointerEvent) => {
    if (!activate()) return;
    point(event);
    const st = s.current;
    // Start the lens where the pointer came in, not in the middle.
    if (st.hover < 0.05) {
      st.x = st.tx;
      st.y = st.ty;
    }
    st.target = 1;
    loop();
  };
  const leave = () => {
    s.current.target = 0;
    loop();
  };

  const Root = href ? "a" : "div";
  const light = theme === "light";

  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio, ...style }} {...props}>
      <Root
        {...(href ? { href } : { role: "group", "aria-label": title })}
        className="group/dp absolute inset-0 block overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{
          borderRadius: cornerRadius,
          background: light ? "#e6e6e3" : "#151515",
          touchAction: "pan-y",
          ["--tw-ring-color" as string]: light ? "#141414" : "#f4f4f2",
          ["--tw-ring-offset-color" as string]: light ? "#f1f1ef" : "#0a0a0a",
        }}
        onPointerEnter={enter}
        onPointerDown={(event: React.PointerEvent) => event.pointerType !== "mouse" && enter(event)}
        onPointerMove={(event: React.PointerEvent) => {
          point(event);
          if (s.current.target > 0) loop();
        }}
        onPointerLeave={leave}
        onPointerUp={(event: React.PointerEvent) => event.pointerType !== "mouse" && leave()}
        onPointerCancel={leave}
      >
        <div ref={boxRef} className="absolute inset-0">
          <img src={image} alt={imageAlt} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full transition-opacity duration-300" style={{ opacity: live ? 1 : 0 }} />
        </div>

        {showRing && !reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {/* Positioned by percentage of the card, then centred on the lens; size follows the radius prop. */}
            <div ref={ringRef} className="absolute top-0 left-0 h-full w-full opacity-0">
              <div
                className="absolute rounded-full border border-white/50 mix-blend-difference"
                style={{ width: `${radius * 200 * (1 / aspectRatio)}%`, aspectRatio: 1, left: 0, top: 0, translate: "-50% -50%" }}
              >
                <span className="absolute top-1/2 left-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
              </div>
            </div>
          </div>
        )}

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 font-mono text-[10px] text-white">
          {label && <span className="rounded-full bg-black/35 px-2.5 py-1 ">{label}</span>}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-white">
          <h3 className="text-[20px] leading-tight font-medium tracking-[-0.01em]">{title}</h3>
          {subtitle && <p className="mt-1 text-[12.5px] text-white/70">{subtitle}</p>}
        </div>
      </Root>
    </div>
  );
}
