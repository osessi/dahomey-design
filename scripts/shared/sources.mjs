/*
 * Upstream files for the generated collections, downloaded once and kept in
 * node_modules/.cache/dahomey-sources: a repository at a pinned commit, or a
 * single file checked against its SHA-1. Nothing here is committed.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const CACHE = path.join(root, "node_modules/.cache/dahomey-sources");

/** A plain name for a cache entry: no path separators, no dots at the start. */
const safe = (name) => name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "_");

const USER_AGENT = "dahomey-design-build/1.0 (+https://github.com/osessi/dahomey-design)";

export async function download(url, attempts = 4) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    if (attempt >= attempts || ![429, 500, 502, 503, 504].includes(response.status)) {
      throw new Error(`${url}: HTTP ${response.status}`);
    }
    await new Promise((r) => setTimeout(r, 2000 * attempt * attempt));
  }
}

/**
 * The files of a GitHub repository at one commit, extracted once into the
 * cache. Returns the folder that holds the repository's top level.
 */
export async function githubAt(repo, sha) {
  if (!/^[a-z0-9-]+\/[a-z0-9._-]+$/i.test(repo) || !/^[0-9a-f]{40}$/.test(sha)) throw new Error(`bad pin ${repo}@${sha}`);
  const dir = path.join(CACHE, safe(`${repo}@${sha}`));
  const done = path.join(dir, ".complete");
  if (existsSync(done)) return path.join(dir, "repo");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const tarball = path.join(dir, "source.tar.gz");
  writeFileSync(tarball, await download(`https://codeload.github.com/${repo}/tar.gz/${sha}`));
  const out = path.join(dir, "repo");
  mkdirSync(out);
  const res = spawnSync("tar", ["-xzf", tarball, "-C", out, "--strip-components=1"], { stdio: "inherit" });
  if (res.status !== 0) throw new Error(`could not extract ${repo}@${sha}`);
  rmSync(tarball);
  writeFileSync(done, sha);
  return out;
}

export const sha1 = (buffer) => createHash("sha1").update(buffer).digest("hex");

/** One file, cached under `name`, accepted only when its SHA-1 matches. */
export async function fileWithSha1(urls, expected, name) {
  const file = path.join(CACHE, "files", safe(name));
  if (existsSync(file)) {
    const cached = readFileSync(file);
    if (sha1(cached) === expected) return cached;
  }
  for (const url of urls) {
    const data = await download(url);
    if (sha1(data) !== expected) continue;
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(`${file}.tmp`, data);
    renameSync(`${file}.tmp`, file);
    return data;
  }
  return null;
}
