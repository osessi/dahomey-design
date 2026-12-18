import type * as THREE from "three";

/**
 * Loading of .glb models: one request per URL for the whole page, however many views show
 * it; a failed load is forgotten, so the next view tries again. The parser is injected
 * (GLTFLoader with the meshopt decoder in the stage, a fake in tests).
 */

export interface LoadedModel {
  /** The scene as loaded: views clone it, never change it. */
  scene: THREE.Object3D;
}

export type ParseModel = (url: string) => Promise<LoadedModel>;

export interface ModelCache {
  get(url: string): Promise<LoadedModel>;
  /** The model if it is already loaded (so a view can build at once). */
  peek(url: string): LoadedModel | undefined;
  has(url: string): boolean;
  clear(): void;
}

/** Only http(s), protocol-relative and same-origin paths load; anything else is refused. */
export function isModelUrl(url: string): boolean {
  if (typeof url !== "string" || !url.trim()) return false;
  if (/^(?:https?:)?\/\//i.test(url)) return true;
  if (url.startsWith("/")) return true;
  return /^[\w.-][\w./-]*\.glb(?:[?#].*)?$/i.test(url);
}

export function createModelCache(parse: ParseModel): ModelCache {
  const pending = new Map<string, Promise<LoadedModel>>();
  const done = new Map<string, LoadedModel>();
  return {
    get(url) {
      const known = pending.get(url);
      if (known) return known;
      if (!isModelUrl(url)) return Promise.reject(new Error(`Not a model URL: ${url}`));
      const p = parse(url).then(
        (model) => {
          done.set(url, model);
          return model;
        },
        (err: unknown) => {
          pending.delete(url);
          throw err;
        },
      );
      pending.set(url, p);
      return p;
    },
    peek: (url) => done.get(url),
    has: (url) => pending.has(url),
    clear() {
      pending.clear();
      done.clear();
    },
  };
}
