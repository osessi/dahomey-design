// Type-checks the site with a source's import in it, and records what does not compile:
//   node scripts/import-registry/check.mjs <source>
// Demos that fail are dropped (the item falls back to no demo), items whose own files fail are
// excluded. Both lists land in sources/<source>.checks.json, which import.mjs reads. Re-run
// import + check until it reports nothing new.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const www = join(here, "../../apps/www");
const id = process.argv[2];
const file = join(here, "sources", `${id}.checks.json`);
const checks = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { demoFails: [], typeFails: {} };
checks.stubs ??= {};
const meta = JSON.parse(readFileSync(join(www, "lib/imported", id, "meta.json"), "utf8"));

// Route types first (new routes from main would read as errors otherwise).
spawnSync(join(www, "node_modules/.bin/next"), ["typegen"], { cwd: www, encoding: "utf8" });
const res = spawnSync(join(www, "node_modules/.bin/tsc"), ["--noEmit", "-p", "tsconfig.json"], { cwd: www, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const lines = res.stdout.split("\n").filter((l) => /error TS/.test(l));
let added = 0;
const other = [];
for (const line of lines) {
  const path = line.slice(0, line.indexOf("("));
  const demo = path.match(new RegExp(`^components/imported/demos/${id}/(.+)\\.tsx$`));
  if (demo) {
    // A name the snippet never defines gets a stand-in once; anything else drops the demo.
    const missing = line.match(/error TS2304: Cannot find name '(\w+)'/)?.[1];
    const stubs = (checks.stubs[demo[1]] ??= []);
    if (missing && !stubs.includes(missing) && !checks.demoFails.includes(demo[1])) (stubs.push(missing), added++);
    else if (!missing || stubs.includes(missing)) {
      if (!checks.demoFails.includes(demo[1])) (checks.demoFails.push(demo[1]), added++);
    }
    continue;
  }
  const own = path.match(new RegExp(`^registry/dahomey/${id}/(.+)$`));
  if (own) {
    for (const item of meta.items.filter((i) => i.files.includes(own[1]))) {
      if (!checks.typeFails[item.slug]) (checks.typeFails[item.slug] = line.slice(line.indexOf("error")).slice(0, 160), added++);
    }
    continue;
  }
  other.push(line);
}
checks.demoFails.sort();
writeFileSync(file, `${JSON.stringify(checks, null, 2)}\n`);
console.log(`${id}: ${lines.length} errors, ${added} new entries (${checks.demoFails.length} demos, ${Object.keys(checks.typeFails).length} items)`);
if (other.length) console.log(`errors elsewhere:\n${other.slice(0, 20).join("\n")}`);
