#!/usr/bin/env node
/*
 * Refreshes the two committed fact files of the flag collection (run by hand,
 * then review the diff):
 *
 *   m49.json      ISO alpha-2 → alpha-3, numeric code, continent and region,
 *                 in English and French, from the UN Statistics Division's
 *                 M49 standard (unstats.un.org/unsd/methodology/m49/overview).
 *   commons.json  for every Wikimedia Commons file of catalogue.mjs: its
 *                 licence (kept only when public domain or CC0), author,
 *                 page, and the SHA-1 the build checks the download against.
 *
 * Usage: node scripts/flags/sync.mjs
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { download } from "../shared/sources.mjs";
import { COMMONS } from "./catalogue.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const API = "https://commons.wikimedia.org/w/api.php";

const decode = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(Number.parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();

/** Rows of one language table of the M49 overview page. */
function m49Rows(html, lang) {
  const start = html.indexOf(`id = "downloadTable${lang}"`);
  if (start < 0) throw new Error(`no ${lang} table`);
  const table = html.slice(start, html.indexOf("</table>", start));
  const body = table.slice(table.indexOf("<tbody>"));
  return body
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/<tr[^>]*>/)
    .slice(1)
    .map((row) => [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => decode(m[1])));
}

const CONTINENT = { "002": "africa", "019": "americas", "142": "asia", "150": "europe", "009": "oceania" };

async function syncM49() {
  const html = (await download("https://unstats.un.org/unsd/methodology/m49/overview/")).toString("utf8");
  const en = m49Rows(html, "EN");
  const fr = new Map(m49Rows(html, "FR").map((r) => [r[10], r]));
  const out = {};
  for (const r of en) {
    const alpha2 = r[10];
    if (!/^[A-Z]{2}$/.test(alpha2)) continue;
    const f = fr.get(alpha2);
    if (!f) throw new Error(`no French row for ${alpha2}`);
    // The region a flag is filed under: the intermediate region when there is one, else the sub-region.
    const region = r[7] ? [r[7], f[7]] : r[5] ? [r[5], f[5]] : null;
    out[alpha2.toLowerCase()] = {
      alpha3: r[11],
      numeric: r[9],
      continent: CONTINENT[r[2]] ?? (alpha2 === "AQ" ? "antarctica" : null),
      region,
    };
  }
  const count = Object.keys(out).length;
  if (count < 240) throw new Error(`M49: only ${count} rows`);
  writeFileSync(path.join(here, "m49.json"), `${JSON.stringify(out, null, 1)}\n`);
  console.log(`m49.json: ${count} areas`);
}

const FREE = new Map([
  ["pd", "Public domain"],
  ["cc0", "CC0 1.0"],
]);

async function syncCommons() {
  const out = {};
  const refused = [];
  for (let i = 0; i < COMMONS.length; i += 40) {
    const batch = COMMONS.slice(i, i + 40);
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      redirects: "1",
      prop: "imageinfo",
      iiprop: "url|sha1|size|mime|extmetadata|timestamp",
      iiextmetadatafilter: "License|LicenseShortName|Artist|UsageTerms",
      titles: batch.map((f) => `File:${f.title}`).join("|"),
    });
    const data = JSON.parse((await download(`${API}?${params}`)).toString("utf8"));
    const redirects = new Map((data.query.redirects ?? []).map((r) => [r.from, r.to]));
    const normalized = new Map((data.query.normalized ?? []).map((n) => [n.from, n.to]));
    const pages = new Map(Object.values(data.query.pages).map((p) => [p.title, p]));
    for (const entry of batch) {
      const asked = `File:${entry.title}`;
      const title = normalized.get(asked) ?? asked;
      const page = pages.get(redirects.get(title) ?? title);
      const info = page?.imageinfo?.[0];
      if (!info) {
        refused.push(`${entry.id}: missing ${entry.title}`);
        continue;
      }
      const meta = info.extmetadata ?? {};
      const license = FREE.get(meta.License?.value ?? "");
      if (!license || info.mime !== "image/svg+xml") {
        refused.push(`${entry.id}: ${meta.LicenseShortName?.value ?? "no licence"}`);
        continue;
      }
      out[entry.id] = {
        file: page.title.replace(/^File:/, ""),
        url: info.url.replace(/\?.*$/, ""),
        page: info.descriptionurl,
        sha1: info.sha1,
        size: info.size,
        uploaded: info.timestamp,
        license,
        author: decode(meta.Artist?.value ?? "") || null,
      };
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  writeFileSync(path.join(here, "commons.json"), `${JSON.stringify(out, null, 1)}\n`);
  console.log(`commons.json: ${Object.keys(out).length} files kept, ${refused.length} refused`);
  for (const line of refused) console.log(`  refused ${line}`);
}

await syncM49();
await syncCommons();
