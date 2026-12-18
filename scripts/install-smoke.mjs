// Install smoke test: installs a registry item into a copy of apps/consumer
// (a stock shadcn project) and checks the install is non-destructive.
//   node scripts/install-smoke.mjs [...items]   (apps/www must be built first)
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const items = process.argv.slice(2).length ? process.argv.slice(2) : ["fa-loader", "avatar-du", "orb-listening", "button", "silver", "select", "card", "badge", "tabs", "kbd", "dialog", "toast", "iso-baobab", "icon-lucide-house", "bot-avatar", "bot-3d", "logo-github", "flag-bj", "3d-gift", "odometer", "route-transition", "event-calendar", "booking", "qr-card", "signing-flow", "chart-area", "kpi-tile", "ai-composer", "chat-thread", "map-bj", "choropleth", "logo-about-me", "logo-30-seconds-of-code", "app-shell", "setup-checklist", "animated-icon-bell", "animated-icon-phone", "amount", "issue-list", "banner", "step-list", "progress-report", "quiz", "soa-table", "presentation-mode", "slide-layouts", "pipeline-bar", "choice-cards", "legal-page", "einvoice-viewer", "document-registry"];
const port = process.env.SMOKE_PORT ?? "3217";
const base = `http://localhost:${port}`;

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, CI: "1" } });
  assert.equal(res.status, 0, `${cmd} ${args.join(" ")} failed`);
}

async function waitFor(url, timeoutMs = 60_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timed out waiting for ${url}`);
}

// A pooled connection the server closed while a long synchronous install blocked the loop resets on reuse: retry once on a fresh one.
async function fetchText(url) {
  try {
    return await (await fetch(url)).text();
  } catch {
    return await (await fetch(url)).text();
  }
}

function portIsFree() {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once("error", () => resolve(false));
    probe.listen(Number(port), () => probe.close(() => resolve(true)));
  });
}

if (!(await portIsFree())) {
  console.error(`port ${port} is already in use: refusing to test against a stale server`);
  process.exit(1);
}

// Spawn the next binary directly (not through pnpm) so kill() reaches the server itself.
const server = spawn(join(root, "apps/www/node_modules/.bin/next"), ["start", "-p", port], {
  cwd: join(root, "apps/www"),
  stdio: "inherit",
});
let serverExited = false;
const serverDied = new Promise((_, reject) =>
  server.once("exit", (code, signal) => {
    serverExited = true;
    reject(new Error(`next start exited early (code ${code}, signal ${signal})`));
  }),
);
serverDied.catch(() => {});
const tmp = mkdtempSync(join(tmpdir(), "dahomey-smoke-"));

// Isometric figures and motion items depend on other items by their absolute registry URL (the public homepage).
// Point those at the local server while the test runs, and put the built files back afterwards.
const publicR = join(root, "apps/www/public/r");
const homepage = JSON.parse(readFileSync(join(root, "apps/www/registry.json"), "utf8")).homepage;
const restore = new Map();
// The chat thread reuses two motion items, which depend on motion-tokens in turn: point those at the local server too.
// The data table depends on the skeleton, which depends on the motion tokens by URL.
const viaUrl = [...items, ...(items.includes("chat-thread") ? ["streaming-text", "thinking-indicator"] : []), ...(items.includes("data-table") ? ["skeleton"] : [])];
for (const item of viaUrl.filter((i) => i.startsWith("iso-") || i.startsWith("3d-") || ["odometer", "route-transition", "chat-thread", "streaming-text", "thinking-indicator", "data-table", "skeleton"].includes(i))) {
  const file = join(publicR, `${item}.json`);
  const text = readFileSync(file, "utf8");
  restore.set(file, text);
  writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
}
// Signature items depend on each other and on base items by absolute URL: point the whole family at the local server.
const SIGN_ITEMS = JSON.parse(readFileSync(join(root, "apps/www/registry-sign.json"), "utf8")).items.map((i) => i.name);
if (items.some((i) => SIGN_ITEMS.includes(i)))
  for (const item of SIGN_ITEMS) {
    const file = join(publicR, `${item}.json`);
    if (restore.has(file)) continue;
    const text = readFileSync(file, "utf8");
    restore.set(file, text);
    writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
  }
// Mascot characters depend on the mascot engine by absolute URL.
for (const item of items.filter((i) => i.startsWith("mascot-"))) {
  const file = join(publicR, `${item}.json`);
  if (restore.has(file)) continue;
  const text = readFileSync(file, "utf8");
  restore.set(file, text);
  writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
}

// Map components depend on each other by absolute URL too: point the whole family at the local server.
const MAP_ITEMS = JSON.parse(readFileSync(join(root, "apps/www/registry-maps.json"), "utf8")).items.map((i) => i.name);
if (items.some((i) => MAP_ITEMS.includes(i) || i.startsWith("map-")))
  for (const item of MAP_ITEMS) {
    const file = join(publicR, `${item}.json`);
    if (restore.has(file)) continue;
    const text = readFileSync(file, "utf8");
    restore.set(file, text);
    writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
  }

// Imported collections (scripts/import-registry) depend on their own parts by absolute URL:
// follow those dependencies from the tested items and point each one at the local server.
for (const queue = [...items]; queue.length; ) {
  const file = join(publicR, `${queue.shift()}.json`);
  if (restore.has(file) || !existsSync(file)) continue;
  const text = readFileSync(file, "utf8");
  const deps = [...text.matchAll(new RegExp(`${homepage.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/r/([\\w-]+)\\.json`, "g"))].map((m) => m[1]);
  if (!deps.length) continue;
  restore.set(file, text);
  writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
  queue.push(...deps);
}
// Knowns UI items depend on their shared parts (knowns-core, motion, button…) by absolute URL: the whole source too.
const KNOWNS_ITEMS = JSON.parse(readFileSync(join(root, "apps/www/registry-knowns.json"), "utf8")).items.map((i) => i.name);
if (items.some((i) => KNOWNS_ITEMS.includes(i)))
  for (const item of KNOWNS_ITEMS) {
    const file = join(publicR, `${item}.json`);
    if (restore.has(file)) continue;
    const text = readFileSync(file, "utf8");
    restore.set(file, text);
    writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
  }
// vip/ui components, blocks and charts install the vip/ui parts they are built from by absolute URL.
for (const [registry, prefix] of [["registry-vipui.json", "vip-"], ["registry-vipcharts.json", "vipc-"]]) {
  if (!items.some((i) => i.startsWith(prefix))) continue;
  for (const item of JSON.parse(readFileSync(join(root, "apps/www", registry), "utf8")).items.map((i) => i.name)) {
    const file = join(publicR, `${item}.json`);
    if (restore.has(file)) continue;
    const text = readFileSync(file, "utf8");
    restore.set(file, text);
    writeFileSync(file, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
  }
}

try {
  await Promise.race([waitFor(`${base}/r/${items[0]}.json`), serverDied]);

  const dir = join(tmp, "consumer");
  cpSync(join(root, "apps/consumer"), dir, {
    recursive: true,
    filter: (src) => !/[\\/](node_modules|\.next|\.turbo|tsconfig\.tsbuildinfo)$/.test(src),
  });
  // The copy lives outside the workspace: install its own dependencies.
  run("pnpm", ["install", "--ignore-workspace", "--no-frozen-lockfile"], dir);
  const read = (f) => readFileSync(join(dir, f), "utf8");
  const buttonBefore = readFileSync(join(dir, "components/ui/stock-button.tsx"));
  // `add --overwrite` replaces any file an item ships or depends on: items must not touch the project's cn().
  const utilsBefore = readFileSync(join(dir, "lib/utils.ts"));
  const cssBefore = read("app/globals.css");
  const stockBefore = readdirSync(join(dir, "components/ui")).sort();

  for (const item of items) {
    // Icon items are built on request and depend on the icon item by its public URL:
    // install a copy pointed at the local server.
    let source = `${base}/r/${item}.json`;
    if (item.startsWith("icon-") || item.startsWith("logo-") || item.startsWith("flag-") || item.startsWith("sound-") || (item.startsWith("map-") && !MAP_ITEMS.includes(item))) {
      const text = await fetchText(source);
      source = join(tmp, `${item}.json`);
      writeFileSync(source, text.replaceAll(`${homepage}/r/`, `${base}/r/`));
    }
    run("pnpm", ["dlx", "--config.minimumReleaseAge=1440", "shadcn@latest", "add", source, "--yes", "--overwrite"], dir);
    // A stylesheet or a colour scale (typographie, echelle-*) has no file: it writes the project's CSS.
    const css = { typographie: ".typography", ...(item.startsWith("echelle-") ? { [item]: `--${item.slice("echelle-".length)}-9` } : {}) }[item];
    if (css) {
      assert.ok(read("app/globals.css").includes(css), `${item} did not write ${css} to globals.css`);
      continue;
    }
    // Items land in components/dahomey (multi-file orb items in components/dahomey/orb/,
    // isometric figures in components/dahomey/isometric/figures/).
    const file = [
      `components/dahomey/${item}.tsx`,
      `components/dahomey/orb/${item}.tsx`,
      `components/dahomey/${item}/${item}.tsx`,
      `lib/${item}.css`,
      `components/dahomey/isometric/figures/${item.replace(/^iso-/, "")}.ts`,
      `components/dahomey/icons/${item.replace(/^icon-/, "")}.tsx`,
      `components/dahomey/logos/${item.replace(/^logo-/, "")}.tsx`,
      `components/dahomey/flags/${item.replace(/^flag-/, "")}.ts`,
      `components/dahomey/3d/${item.replace(/^3d-/, "")}.tsx`,
      `components/dahomey/motion/${item}.tsx`,
      `components/dahomey/calendar/${item}.tsx`,
      `components/dahomey/sign/${item}.tsx`,
      `components/dahomey/ui/${item}.tsx`,
      `components/dahomey/blocks/${item}.tsx`,
      `components/dahomey/maps/${item}.tsx`,
      `components/dahomey/maps/data/${item.replace(/^map-/, "")}.ts`,
      `components/dahomey/charts/${item}.tsx`,
      `components/dahomey/ai/${item}.tsx`,
      `components/dahomey/data/${item}.tsx`,
      `components/dahomey/sound/${item}.ts`,
      `components/dahomey/sound/${item}.tsx`,
      `components/dahomey/sound/sounds/${item.replace(/^sound-/, "")}.ts`,
      // Imported collections (scripts/import-registry): the item's first file, wherever its source puts it.
      // (Items built on request, like icons, flags, sounds and maps, have no static file.)
      ...(existsSync(join(publicR, `${item}.json`)) ? JSON.parse(readFileSync(join(publicR, `${item}.json`), "utf8")).files.filter((f) => f.target).slice(0, 1).map((f) => f.target.replace(/^@?components\//, "components/")) : []),
      `components/dahomey/mascot/characters/${item.replace(/^mascot-/, "")}.ts`,
      // Illustrations (`illu-<library>-<slug>`, built on request): components/dahomey/illustrations/<library>/<slug>.tsx.
      `components/dahomey/illustrations/${item.replace(/^illu-(open-peeps|open-doodles|humaaans|ira-design)-/, "$1/")}.tsx`,
    ].find((f) =>
      existsSync(join(dir, f)),
    );
    assert.ok(file && read(file).length > 0, `${item} was not installed`);
  }
  // An icon brings the Icon component and its style engine with it.
  // A logo is one self-contained file that keeps its trademark and source notice.
  if (items.includes("logo-github")) {
    assert.match(read("components/dahomey/logos/github.tsx"), /trademarks of their owner/, "the logo file lost its notice");
    assert.match(read("components/dahomey/logos/github.tsx"), /svgl\.app\/library\/github/, "the logo file lost its source");
  }
  // A flag brings the Flag component with it, and keeps its licence notice.
  if (items.some((i) => i.startsWith("flag-"))) {
    assert.ok(existsSync(join(dir, "components/dahomey/flag.tsx")), "flag.tsx was not installed with the flag");
    assert.match(read("components/dahomey/flags/bj.ts"), /flag-icons .*MIT/, "the flag file lost its licence notice");
  }
  if (items.some((i) => i.startsWith("icon-"))) {
    assert.ok(existsSync(join(dir, "components/dahomey/icon.tsx")), "icon.tsx was not installed with the icon");
    assert.ok(existsSync(join(dir, "lib/icon-engine.ts")), "lib/icon-engine.ts was not installed with the icon");
    assert.match(read("components/dahomey/icons/lucide-house.tsx"), /ISC/, "the icon file lost its licence notice");
  }
  // A figure brings the isometric engine with it, next to the figures folder.
  if (items.some((i) => i.startsWith("iso-"))) {
    for (const f of ["types.ts", "engine.ts", "isometric.tsx"])
      assert.ok(existsSync(join(dir, "components/dahomey/isometric", f)), `isometric engine file ${f} missing`);
    assert.match(read("components/dahomey/isometric/isometric.tsx"), /from "\.\/engine"/, "isometric.tsx does not import ./engine");
  }
  // A 3D model brings the model-3d engine with it; its .glb stays on the registry, by absolute URL.
  if (items.some((i) => i.startsWith("3d-"))) {
    for (const f of ["model-3d.tsx", "stage.ts", "loader.ts", "materials.ts", "motion.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey/model-3d", f)), `model-3d engine file ${f} missing`);
    assert.match(read("components/dahomey/3d/gift.tsx"), /from "@\/components\/dahomey\/model-3d\/model-3d"/, "the gift does not import the engine");
    assert.match(read("components/dahomey/3d/gift.tsx"), new RegExp(`${homepage.replace(/[.]/g, "\\.")}/3d/gift\\.glb`), "the gift lost its model URL");
  }
  // Fa items bring the sign model with them.
  if (items.some((i) => ["fa-sign", "fa-loader", "avatar-du"].includes(i))) {
    assert.match(read("lib/fa.ts"), /export function signFromString/, "lib/fa.ts missing");
    assert.match(read("components/dahomey/fa-sign.tsx"), /from "@\/lib\/fa"/, "fa-sign does not import the sign model from @/lib/fa");
  }
  // The silver hairline ships as lib/silver.css; Button and Badge import it for their silver variant.
  if (items.some((i) => ["silver", "button", "badge"].includes(i))) {
    assert.match(read("lib/silver.css"), /@property --dahomey-angle/, "lib/silver.css missing or incomplete");
    assert.match(read("lib/silver.css"), /\.dahomey-silver::after/, "lib/silver.css lacks the hairline rules");
  }
  if (items.includes("button")) {
    assert.match(read("components/dahomey/button.tsx"), /import "@\/lib\/silver\.css"/, "button does not import @/lib/silver.css");
    assert.match(read("components/dahomey/button.tsx"), /from "@\/components\/dahomey\/fa-loader"/, "button does not import the Fa loader");
  }
  if (items.includes("badge")) {
    assert.match(read("components/dahomey/badge.tsx"), /import "@\/lib\/silver\.css"/, "badge does not import @/lib/silver.css");
  }
  assert.ok(
    readFileSync(join(dir, "components/ui/stock-button.tsx")).equals(buttonBefore),
    "stock-button.tsx was modified",
  );
  assert.ok(readFileSync(join(dir, "lib/utils.ts")).equals(utilsBefore), "lib/utils.ts was modified");
  // Dahomey items live in components/dahomey: the stock shadcn folder gains or loses nothing.
  assert.deepEqual(readdirSync(join(dir, "components/ui")).sort(), stockBefore, "components/ui changed");
  const after = read("app/globals.css").split("\n");
  const removed = cssBefore.split("\n").filter((l) => l.trim() && !after.includes(l));
  assert.deepEqual(removed, [], "globals.css lost lines");

  // Items that read Dahomey's extra tokens bring them: added to globals.css, light and dark, and mapped for Tailwind.
  if (items.some((i) => ["tabs", "kbd", "badge", "card", "avatar", "avatar-du", "button"].includes(i) || i.startsWith("orb"))) {
    const css = read("app/globals.css");
    for (const name of ["surface-1", "surface-2", "surface-3", "brand-2", "brand-3"]) {
      assert.match(css, new RegExp(`:root\\s*\\{[^}]*--${name}:\\s*#`), `globals.css :root lacks --${name}`);
      assert.match(css, new RegExp(`\\.dark\\s*\\{[^}]*--${name}:\\s*#`), `globals.css .dark lacks --${name}`);
      assert.match(css, new RegExp(`--color-${name}:\\s*var\\(--${name}\\)`), `@theme lacks --color-${name}`);
    }
  }

  // A page that renders the installed items, so the build compiles their imports and generates their classes.
  const uses = {
    tabs: ['import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dahomey/tabs";', '<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList><TabsContent value="a">a</TabsContent></Tabs>'],
    kbd: ['import { Kbd } from "@/components/dahomey/kbd";', "<Kbd>K</Kbd>"],
    badge: ['import { Badge } from "@/components/dahomey/badge";', '<Badge variant="secondary">Nouveau</Badge>'],
    card: ['import { Card, CardFooter } from "@/components/dahomey/card";', "<Card><CardFooter>Pied</CardFooter></Card>"],
    button: ['import { Button } from "@/components/dahomey/button";', '<Button variant="tonal">Continuer</Button>'],
    "avatar-du": ['import { AvatarDu } from "@/components/dahomey/avatar-du";', '<AvatarDu seed="Sêssi" />'],
    "bot-avatar": ['import { BotAvatar } from "@/components/dahomey/bot-avatar";', '<BotAvatar seed="Agbo" state="speaking" variant="duotone" />'],
    "bot-3d": ['import { Bot3D } from "@/components/dahomey/bot-3d/bot-3d";', '<Bot3D kind="cube" eyes="visor" state="thinking" color="var(--brand-2)" label="Codeur" />'],
    // The import path the site's snippets show for the orb.
    "logo-github": ['import { GithubLogo } from "@/components/dahomey/logos/github";', '<GithubLogo className="size-8" />'],
    "logo-about-me": ['import { AboutMeLogo } from "@/components/dahomey/logos/about-me";', '<AboutMeLogo className="size-8" /><AboutMeLogo theme="dark" className="size-8" />'],
    "logo-30-seconds-of-code": ['import { Logo30SecondsOfCodeLogo } from "@/components/dahomey/logos/30-seconds-of-code";', '<Logo30SecondsOfCodeLogo className="size-8" />'],
    "flag-bj": ['import "@/components/dahomey/flags/bj";\nimport { Flag } from "@/components/dahomey/flag";', '<Flag code="bj" shape="circle" size={32} /><Flag code="bj" shape="wave" size={32} />'],
    "icon-lucide-house": ['import { LucideHouse } from "@/components/dahomey/icons/lucide-house";', '<LucideHouse variant="duotone" color="primary" title="Maison" />'],
    "qr-card": ['import { QrCard } from "@/components/dahomey/sign/qr-card";', '<QrCard value="https://example.com/v?code=EMG-7K4Q" title="Émargement" code="EMG-7K4Q" />'],
    // The flow takes handlers, which a server page cannot pass: type-check it, render its viewer.
    "signing-flow": ['import type { SigningFlowProps } from "@/components/dahomey/sign/signing-flow";\nimport { PdfViewer } from "@/components/dahomey/sign/pdf-viewer";', '<PdfViewer src={null} name={"contrat.pdf" satisfies SigningFlowProps["name"]} />'],
    "chart-area": ['import { AreaChart } from "@/components/dahomey/charts/chart-area";', '<AreaChart label="Visites" x="mois" data={[{ mois: "janv.", v: 1200 }, { mois: "févr.", v: 1840 }]} series={[{ key: "v", label: "Visites" }]} />'],
    "kpi-tile": ['import { KpiTile } from "@/components/dahomey/charts/kpi-tile";', '<KpiTile label="Revenus" value={48250} previous={42900} format={{ suffix: " €" }} trend={[3, 5, 4, 8]} />'],
    "event-calendar": ['import { EventCalendar } from "@/components/dahomey/calendar/event-calendar";\nimport { Booking } from "@/components/dahomey/calendar/booking";', '<EventCalendar timeZone="Africa/Porto-Novo" defaultView="month" defaultEvents={[]} /><Booking host={{ name: "Afi" }} title="Appel" hostTimeZone="Africa/Porto-Novo" hours={{ 1: [[540, 720]] }} />'],
    // The composer takes callbacks: it is rendered from a client file (written below).
    "ai-composer": ['import { ComposerSmoke } from "./composer-smoke";', "<ComposerSmoke />"],
    "app-shell": ['import { AppShell } from "@/components/dahomey/app/app-shell";\nimport { NavRail, NavRailItem, NavRailSection } from "@/components/dahomey/app/nav-rail";', '<AppShell contained className="h-96" brand={<b>Atelier</b>} navigation={<NavRail><NavRailSection title="Travail"><NavRailItem href="/" label="Accueil" icon={<span />} active badge={3} /></NavRailSection></NavRail>}><p>Page</p></AppShell>'],
    "amount": ['import { Amount } from "@/components/dahomey/work/amount";', '<Amount value={123456} currency="EUR" />'],
    "presentation-mode": ['import { PresentationMode } from "@/components/dahomey/editor/presentation-mode";', '<PresentationMode open={false} onOpenChange={() => {}} count={1} renderSlide={() => null} />'],
    "slide-layouts": ['import { SlideContent, layoutDefaults } from "@/components/dahomey/editor/slide-layouts";', '<SlideContent slide={{ id: "s", layout: "closing", data: layoutDefaults("closing") }} />'],
    "quiz": ['import { Quiz } from "@/components/dahomey/lms/quiz";', '<Quiz questions={[{ id: "q", kind: "single", prompt: "Combien font deux et deux ?", choices: [{ id: "a", label: "Quatre" }, { id: "b", label: "Cinq" }] }]} answerKey={{ q: { correct: ["a"] } }} />'],
    "soa-table": ['import { SoaTable } from "@/components/dahomey/compliance/soa-table";', '<SoaTable defaultEntries={[{ id: "a", ref: "5.15", title: "Contrôle d\'accès", applicable: true, reasons: ["risk"], maturity: "managed" }]} />'],
    "banner": ['import { Banner } from "@/components/dahomey/refined/banner";', '<Banner tag="Nouveau">Bannière installée</Banner>'],
    "step-list": ['import { StepList } from "@/components/dahomey/refined/step-list";', '<StepList items={[{ title: "Première étape" }, { title: "Deuxième étape" }]} />'],
    "progress-report": ['import { ProgressReport } from "@/components/dahomey/refined/progress-report";', '<ProgressReport pupil="Awa Mensah" period="Trimestre installé" subjects={[{ name: "Mathématiques", scores: [11, 14], average: 12 }]} />'],
    "pipeline-bar": ['import { PipelineBar } from "@/components/dahomey/refined/pipeline-bar";', '<PipelineBar stages={[{ id: "a", label: "Nouveaux", count: 2 }, { id: "b", label: "Certifiés", count: 6 }]} />'],
    "choice-cards": ['import { ChoiceCards } from "@/components/dahomey/refined/choice-cards";', '<ChoiceCards legend="Pour qui ?" defaultValue={["a"]} options={[{ value: "a", title: "Choix installé" }, { value: "b", title: "Autre" }]} />'],
    "legal-page": ['import { LegalPage } from "@/components/dahomey/refined/legal-page";', '<LegalPage title="Mentions" updatedAt="2026-12-03" sections={[{ id: "editeur", title: "Éditeur du site", content: <p>Page légale installée</p> }]} />'],
    "einvoice-viewer": ['import { EInvoiceViewer } from "@/components/dahomey/refined/einvoice-viewer";', '<EInvoiceViewer invoice={{ number: "F-SMOKE-1", issuedAt: "2026-12-02", dueAt: "2027-01-01", seller: { name: "Vendeur", address: "Lyon" }, buyer: { name: "Acheteur", address: "Marseille" }, lines: [{ label: "Ligne installée", quantity: 1, unit: 1000, vat: 20 }] }} />'],
    "document-registry": ['import { DocumentRegistry } from "@/components/dahomey/refined/document-registry";', '<DocumentRegistry now={new Date("2026-12-18")} documents={[{ id: "a", name: "Registre installé", category: "Test", filedAt: "2026-01-01", expiresAt: "2027-01-01" }]} />'],
    "issue-list": ['import { IssueList } from "@/components/dahomey/work/issue-list";', '<IssueList statuses={[{ id: "todo", label: "À faire", kind: "todo" }]} defaultIssues={[{ id: "1", title: "Premier ticket", status: "todo", priority: "high" }]} />'],
    "setup-checklist": ['import { SetupChecklist } from "@/components/dahomey/app/setup-checklist";', '<SetupChecklist title="Bien démarrer" items={[{ id: "a", label: "Profil", status: "done" }, { id: "b", label: "Équipe", status: "current" }]} />'],
    "animated-icon-bell": ['import { BellIcon } from "@/components/dahomey/animated-icon/bell";', '<BellIcon size={24} className="text-primary" />'],
    "animated-icon-phone": ['import { PhoneIcon } from "@/components/dahomey/animated-icon/phone";', "<PhoneIcon size={24} />"],
    "chat-thread": ['import { ChatThread } from "@/components/dahomey/ai/chat-thread";', '<ChatThread className="h-96" assistant={{ name: "Ifa" }} messages={[{ id: "1", role: "user", content: "Bonjour", createdAt: 0 }, { id: "2", role: "assistant", content: "**Bonjour** [1]", createdAt: 0, status: "done", citations: [{ index: 1, title: "MDN", url: "https://developer.mozilla.org" }] }]} />'],
    "iso-baobab": ['import { Isometric } from "@/components/dahomey/isometric/isometric";\nimport baobab from "@/components/dahomey/isometric/figures/baobab";', '<Isometric figure={baobab} variant="duotone" />'],
    "3d-gift": ['import { Gift3D } from "@/components/dahomey/3d/gift";', '<Gift3D size={200} preset="glass" />'],
    odometer: ['import { Odometer } from "@/components/dahomey/motion/odometer";', "<Odometer value={1204} suffix=\" €\" />"],
    "route-transition": ['import { RouteTransition } from "@/components/dahomey/motion/route-transition";', '<RouteTransition routeKey="/smoke"><p>Page</p></RouteTransition>'],
    "floating-header": ['import { FloatingHeader } from "@/components/dahomey/blocks/floating-header";', '<FloatingHeader brand="Atelier" menu={{ label: "Expertises", links: [{ label: "Design", href: "#d" }] }} links={[{ label: "Tarifs", href: "#t" }]} cta={{ label: "Contact", href: "#c" }} />'],
    "ticket-footer": ['import { TicketFooter } from "@/components/dahomey/blocks/ticket-footer";', "<TicketFooter />"],
    "slant-morph-button": ['import { SlantMorphButton } from "@/components/dahomey/ui/slant-morph-button";', "<SlantMorphButton>Voir le projet</SlantMorphButton>"],
    // A map item is data: the choropleth draws it.
    choropleth: ['import { Choropleth } from "@/components/dahomey/maps/choropleth";\nimport { mapBj } from "@/components/dahomey/maps/data/bj";', '<Choropleth data={mapBj} values={{ "BJ-LI": 3, "BJ-OU": 2, "BJ-AQ": 1 }} legendTitle="Indice" />'],
    "data-table": ['import { DataTable } from "@/components/dahomey/data/data-table";', '<DataTable label="Smoke" data={[{ id: "a", name: "Awa" }]} columns={[{ id: "name", header: "Nom", pinned: true }]} />'],
    "command-palette": ['import { CommandPalette } from "@/components/dahomey/data/command-palette";', '<CommandPalette items={[{ id: "x", label: "Nouveau" }]} />'],
    "sound-button": ['import { SoundButton } from "@/components/dahomey/sound/sound-button";\nimport { click001Sound } from "@/components/dahomey/sound/sounds/click-001";', '<SoundButton sound={click001Sound}>Jouer</SoundButton>'],
    "mascot-munch": ['import { Mascot } from "@/components/dahomey/mascot/mascot";\nimport munch from "@/components/dahomey/mascot/characters/munch";', '<Mascot character={munch} mood="happy" size={160} label="Munch" />'],
    "mascot-kpo": ['import { Mascot as KpoMascot } from "@/components/dahomey/mascot/mascot";\nimport kpo from "@/components/dahomey/mascot/characters/kpo";', '<KpoMascot character={kpo} material="ceramic" mood="waving" size={160} label="Kpo" />'],
    "orb-listening": ['import { Orb } from "@/components/dahomey/orb/orb";\nimport { OrbListening } from "@/components/dahomey/orb/orb-listening";', '<OrbListening label="Ifa" /><Orb state="thinking" aria-hidden />'],
  };
  const used = Object.entries(uses).filter(([name]) => items.includes(name));
  mkdirSync(join(dir, "app/smoke"), { recursive: true });
  if (items.includes("ai-composer"))
    writeFileSync(
      join(dir, "app/smoke/composer-smoke.tsx"),
      `"use client";\nimport { AiComposer } from "@/components/dahomey/ai/ai-composer";\n\nexport function ComposerSmoke() {\n  return <AiComposer onSend={() => {}} onTranscribe={async () => ""} commands={[{ name: "resume", label: "Résumer" }]} models={[{ id: "a", label: "Rapide" }, { id: "b", label: "Précis" }]} />;\n}\n`,
    );
  writeFileSync(
    join(dir, "app/smoke/page.tsx"),
    `${used.map(([, [imp]]) => imp).join("\n")}\n\nexport default function Smoke() {\n  return (\n    <main>\n      ${used.map(([, [, jsx]]) => jsx).join("\n      ")}\n    </main>\n  );\n}\n`,
  );

  run("pnpm", ["build"], dir);

  // Tabs, Kbd and Badge render on a surface: their background class must exist in the built CSS.
  const cssFiles = (d) =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? cssFiles(join(d, e.name)) : e.name.endsWith(".css") ? [join(d, e.name)] : [],
    );
  const builtCss = cssFiles(join(dir, ".next/static")).map((f) => readFileSync(f, "utf8")).join("\n");
  const html = readFileSync(join(dir, ".next/server/app/smoke.html"), "utf8");
  if (items.includes("bot-avatar")) {
    assert.match(read("components/dahomey/bot-model.ts"), /export function botFromSeed/, "components/dahomey/bot-model.ts missing");
    assert.match(html, /<svg[^>]*data-state="speaking"/, "the installed bot avatar is not rendered");
  }
  if (items.some((i) => i === "mascot" || i.startsWith("mascot-"))) {
    for (const f of ["mascot.tsx", "stage.ts", "shader.ts", "motion.ts", "noise.ts", "types.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey/mascot", f)), `mascot engine file ${f} missing`);
    for (const f of ["shader.ts", "motion.ts", "noise.ts"])
      assert.match(read(`components/dahomey/mascot/${f}`), /MIT License/, `the mascot engine's ${f} lost the starter's MIT notice`);
    if (items.includes("mascot-munch"))
      assert.match(read("components/dahomey/mascot/characters/munch.ts"), /MIT License/, "Munch lost the starter's MIT notice");
    if (items.includes("mascot-munch")) assert.match(html, /<div[^>]*role="img"[^>]*aria-label="Munch"[^>]*data-mascot="munch"/, "the installed mascot is not rendered");
    if (items.includes("mascot-kpo")) assert.match(html, /data-mascot="kpo"[^>]*data-material="ceramic"/, "the installed Kpo is not rendered");
  }
  if (items.includes("bot-3d")) {
    for (const f of ["bot-3d.tsx", "stage.ts", "rigs.ts", "materials.ts", "shaders.ts", "motion.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey/bot-3d", f)), `bot-3d file ${f} missing`);
    assert.ok(existsSync(join(dir, "node_modules/three/package.json")), "three was not installed with bot-3d");
    assert.match(html, /<div[^>]*role="img"[^>]*aria-label="Codeur"[^>]*data-bot-kind="cube"/, "the installed 3D bot is not rendered");
  }
  // The AI family brings its shared core, the silver hairline for the composer, and the motion items the thread reuses.
  if (items.includes("ai-composer")) {
    for (const f of ["ai-core.ts", "ai-icons.tsx", "audio.ts", "waveform.tsx", "voice-input.tsx"])
      assert.ok(existsSync(join(dir, "components/dahomey/ai", f)), `ai file ${f} missing`);
    assert.match(read("components/dahomey/ai/ai-composer.tsx"), /import "@\/lib\/silver\.css"/, "ai-composer does not import @/lib/silver.css");
    assert.match(html, /data-slot="ai-composer"/, "the installed composer is not rendered");
  }
  // The application family ships its shared core and pieces with every item.
  if (items.includes("app-shell")) {
    for (const f of ["app-core.ts", "app-ui.tsx", "nav-rail.tsx", "app-shell.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/app", f)), `app file ${f} missing`);
    assert.match(html, /data-slot="app-shell"/, "the installed app shell is not rendered");
    assert.match(html, /aria-current="page"/, "the installed rail does not mark the page");
  }
  // Every animated icon ships with the family's base and Dahomey's motion tokens.
  if (items.includes("animated-icon-bell")) {
    for (const f of ["animated-icon.tsx", "use-icon-motion.ts", "bell.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/animated-icon", f)), `animated icon file ${f} missing`);
    assert.ok(existsSync(join(dir, "components/dahomey/motion/motion-tokens.ts")), "motion-tokens missing with the animated icons");
    assert.match(html, /data-slot="animated-icon"[^>]*>\s*<svg[^>]*viewBox="0 0 256 256"/, "the installed bell is not rendered");
  }
  // The work family ships its shared core and pieces with every item.
  if (items.includes("amount")) {
    for (const f of ["work-core.ts", "work-ui.tsx", "amount.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/work", f)), `work file ${f} missing`);
    assert.match(html, /1[\s\u00a0\u202f]234,56/, "the installed amount does not print its value");
  }
  // The editor family ships its shared pieces with every item.
  if (items.includes("slide-layouts")) {
    for (const f of ["editor-ui.tsx", "slide-layouts.tsx", "presentation-mode.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/editor", f)), `editor file ${f} missing`);
    assert.match(html, /Merci/, "the installed slide layout is not rendered");
  }
  if (items.includes("issue-list")) assert.match(html, /Premier ticket/, "the installed issue list is not rendered");
  // The learning family ships its core and pieces with every item.
  if (items.includes("quiz")) {
    for (const f of ["lms-core.ts", "lms-ui.tsx", "quiz.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/lms", f)), `lms file ${f} missing`);
    assert.match(html, /Combien font deux et deux/, "the installed quiz is not rendered");
  }
  if (items.includes("soa-table")) assert.match(html, /data-slot="soa-table"/, "the installed statement of applicability is not rendered");
  if (items.includes("banner")) {
    for (const f of ["refined-core.ts", "refined-ui.tsx", "banner.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/refined", f)), `refined file ${f} missing`);
    assert.match(html, /Bannière installée/, "the installed banner is not rendered");
  }
  if (items.includes("step-list")) assert.match(html, /Deuxième étape/, "the installed step list is not rendered");
  if (items.includes("progress-report")) {
    for (const f of ["refined-ui.tsx", "progress-report.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/refined", f)), `refined file ${f} missing`);
    assert.match(html, /Trimestre installé/, "the installed progress report is not rendered");
  }
  if (items.includes("pipeline-bar")) assert.match(html, /Certifiés/, "the installed pipeline bar is not rendered");
  if (items.includes("choice-cards")) assert.match(html, /Choix installé/, "the installed choice cards are not rendered");
  if (items.includes("legal-page")) assert.match(html, /Page légale installée/, "the installed legal page is not rendered");
  if (items.includes("einvoice-viewer")) {
    for (const f of ["refined-screens-core.ts", "refined-ui.tsx", "einvoice-viewer.tsx"]) assert.ok(existsSync(join(dir, "components/dahomey/refined", f)), `refined file ${f} missing`);
    assert.match(html, /Ligne installée/, "the installed e-invoice viewer is not rendered");
  }
  if (items.includes("document-registry")) assert.match(html, /Registre installé/, "the installed document registry is not rendered");
  if (items.includes("setup-checklist")) assert.match(html, /role="progressbar"[^>]*aria-valuenow="1"/, "the installed checklist does not draw its progress");
  if (items.includes("chat-thread")) {
    for (const f of ["markdown.ts", "markdown-view.tsx", "ai-hooks.ts"]) assert.ok(existsSync(join(dir, "components/dahomey/ai", f)), `ai file ${f} missing`);
    for (const f of ["streaming-text.tsx", "thinking-indicator.tsx", "motion-tokens.ts"]) assert.ok(existsSync(join(dir, "components/dahomey/motion", f)), `motion file ${f} missing with chat-thread`);
    assert.match(html, /data-slot="chat-thread"/, "the installed thread is not rendered");
    assert.match(html, /<strong[^>]*>Bonjour<\/strong>/, "the installed thread does not render Markdown");
  }
  // Motion items bring the motion package and the shared tokens and hooks.
  if (items.some((i) => ["odometer", "route-transition"].includes(i))) {
    assert.ok(existsSync(join(dir, "node_modules/motion/package.json")), "motion was not installed with the motion items");
    for (const f of ["motion-tokens.ts", "use-in-view.ts", "format-number.ts"].filter((f) => f !== "format-number.ts" || items.includes("odometer")))
      assert.ok(existsSync(join(dir, "components/dahomey/motion", f)), `motion file ${f} missing`);
    if (items.includes("odometer")) assert.match(html, /data-slot="odometer"/, "the installed odometer is not rendered");
    if (items.includes("route-transition")) assert.match(html, /data-slot="route-transition"/, "the installed route transition is not rendered");
  }
  // A map brings the map core; the choropleth renders on the server with its regions.
  if (items.includes("map-bj")) {
    assert.match(read("components/dahomey/maps/data/bj.ts"), /Natural Earth v5\.1\.2, public domain/, "the map file lost its source notice");
    assert.ok(existsSync(join(dir, "components/dahomey/maps/map-core.ts")), "map-core.ts was not installed with the map");
    assert.ok(existsSync(join(dir, "node_modules/d3-geo/package.json")), "d3-geo was not installed with the map");
  }
  if (items.includes("choropleth") && items.includes("map-bj")) {
    assert.match(html, /data-slot="map"/, "the installed choropleth is not rendered");
    assert.match(html, /data-region="BJ-LI"/, "the installed choropleth has no regions");
    assert.match(html, /aria-label="Littoral : 3"/, "the installed choropleth does not name its regions");
  }
  if (items.includes("event-calendar")) {
    for (const f of ["calendar-core.ts", "time-grid.tsx", "calendar-month.tsx", "event-dialog.tsx", "booking.tsx"])
      assert.ok(existsSync(join(dir, "components/dahomey/calendar", f)), `calendar file ${f} missing`);
    assert.ok(existsSync(join(dir, "node_modules/date-fns/package.json")), "date-fns was not installed with the calendar");
    assert.ok(existsSync(join(dir, "node_modules/@date-fns/tz/package.json")), "@date-fns/tz was not installed with the calendar");
  }
  // Signature items bring the shared core, their sibling items and their npm packages.
  if (items.includes("signing-flow")) {
    for (const f of ["sign-core.ts", "morph-dialog.tsx", "pdf-viewer.tsx", "signature-pad.tsx", "signature-export.ts", "signing-flow.tsx"])
      assert.ok(existsSync(join(dir, "components/dahomey/sign", f)), `signature file ${f} missing`);
    for (const pkg of ["pdfjs-dist", "perfect-freehand", "motion"]) assert.ok(existsSync(join(dir, `node_modules/${pkg}/package.json`)), `${pkg} was not installed with signing-flow`);
    assert.match(html, /data-slot="pdf-viewer"/, "the installed PDF viewer is not rendered");
  }
  if (items.includes("qr-card")) {
    assert.ok(existsSync(join(dir, "node_modules/qrcode/package.json")), "qrcode was not installed with the QR card");
    assert.match(html, /data-slot="qr-card"[\s\S]*<svg[^>]*viewBox="0 0 \d+ \d+"/, "the installed QR card is not rendered");
  }
  if (items.includes("chart-area")) {
    for (const f of ["charts/chart-core.ts", "charts/chart-frame.tsx", "charts/cartesian.tsx", "motion/format-number.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey", f)), `chart file ${f} missing`);
    for (const dep of ["d3-scale", "d3-shape", "motion"]) assert.ok(existsSync(join(dir, `node_modules/${dep}/package.json`)), `${dep} was not installed with the chart`);
    assert.match(html, /<figure[^>]*data-slot="chart"/, "the installed area chart is not rendered");
    assert.match(html, /<caption>Visites<\/caption>[\s\S]*févr\.[\s\S]*1\u202f840/, "the area chart data table is missing or not formatted in fr-FR");
  }
  if (items.includes("kpi-tile")) assert.match(html, /data-slot="kpi-tile"[\s\S]*48\u202f250 €/, "the installed KPI tile is not rendered");
  if (items.includes("data-table")) {
    for (const f of ["data-table.tsx", "table-core.ts", "data-ui.tsx", "hotkeys.ts", "filters.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey/data", f)), `data-table file ${f} missing`);
    for (const dep of ["@tanstack/react-table", "@tanstack/react-virtual"]) assert.ok(existsSync(join(dir, "node_modules", dep, "package.json")), `${dep} was not installed with the data table`);
    assert.ok(existsSync(join(dir, "components/dahomey/checkbox.tsx")), "the data table did not bring the checkbox");
    assert.ok(existsSync(join(dir, "components/dahomey/motion/skeleton.tsx")), "the data table did not bring the skeleton");
    assert.match(html, /<table[^>]*role="grid"[^>]*aria-label="Smoke"/, "the installed data table is not rendered");
  }
  if (items.includes("command-palette")) assert.ok(existsSync(join(dir, "node_modules/cmdk/package.json")), "cmdk was not installed with the command palette");
  if (items.includes("logo-github")) assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="GitHub"/, "the installed logo is not rendered");
  // Simple Icons logos: official colour, the plain white version on dark, and their licence notice.
  if (items.includes("logo-about-me")) {
    assert.match(read("components/dahomey/logos/about-me.tsx"), /simple-icons\/simple-icons\/blob\/[0-9a-f]{40}\/icons\/aboutdotme\.svg/, "the Simple Icons logo lost its source");
    assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="about\.me"[\s\S]*fill="#333"[\s\S]*fill="#fff"/i, "the installed Simple Icons logo is not rendered in both versions");
  }
  if (items.includes("logo-30-seconds-of-code")) {
    assert.match(read("components/dahomey/logos/30-seconds-of-code.tsx"), /icon licence CC-BY-4\.0/, "the Simple Icons logo lost its own licence notice");
    assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="30 seconds of code"/, "the installed Simple Icons logo is not rendered");
  }
  // A sound brings the use-sound engine with it, and keeps its credit; the button renders.
  if (items.includes("use-sound") || items.some((i) => /^sound-(?!button$|provider$)/.test(i))) {
    for (const f of ["sound-engine.ts", "sound-context.ts", "use-sound.ts"])
      assert.ok(existsSync(join(dir, "components/dahomey/sound", f)), `use-sound file ${f} missing`);
  }
  if (items.includes("sound-click-001")) {
    const sound = read("components/dahomey/sound/sounds/click-001.ts");
    assert.match(sound, /Kenney[\s\S]*CC0/, "the sound file lost its credit");
    assert.match(sound, /src: "data:audio\/mpeg;base64,/, "the sound file has no audio");
  }
  if (items.includes("sound-button")) assert.match(html, /<button[^>]*data-slot="sound-button"[^>]*>Jouer/, "the installed sound button is not rendered");
  if (items.includes("flag-bj")) {
    assert.match(html, /<svg[^>]*aria-label="Bénin"[^>]*data-flag="bj"[^>]*data-shape="circle"/, "the installed flag is not rendered");
    assert.match(html, /data-shape="wave"[\s\S]*dh-flag-cloth/, "the waving flag is not rendered");
  }
  if (items.includes("icon-lucide-house")) assert.match(html, /<svg[^>]*role="img"[^>]*aria-label="Maison"/, "the installed icon is not rendered");
  if (items.includes("floating-header")) {
    for (const f of ["blocks/nav-dropdown.tsx", "blocks/mobile-menu.tsx", "ui/chamfer-cta.tsx", "ui/diamond.tsx"])
      assert.ok(existsSync(join(dir, "components/dahomey", f)), `floating-header file ${f} missing`);
    assert.ok(existsSync(join(dir, "node_modules/motion/package.json")), "motion was not installed with floating-header");
    assert.match(html, /<header[^>]*>[\s\S]*Atelier/, "the installed header is not rendered");
  }
  if (items.includes("ticket-footer")) {
    assert.match(read("components/dahomey/ui/dga.ts"), /export function chamfer/, "ticket-footer did not bring dga.ts");
    assert.match(read("components/dahomey/blocks/ticket-footer.tsx"), /kedhareswer/, "the ticket footer lost its licence notice");
    assert.match(html, /<footer[^>]*class="tsf/, "the installed ticket footer is not rendered");
  }
  if (items.includes("slant-morph-button")) assert.match(read("components/dahomey/ui/slant-morph-button.tsx"), /StaticMania/, "the slant morph button lost its notice");
  if (items.includes("iso-baobab")) assert.match(html, /<svg[^>]*data-figure="baobab"/, "the installed baobab figure is not rendered");
  const escape = (cls) => cls.replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`);
  for (const slot of ["tabs-list", "kbd", "badge"].filter((s) => items.includes(s === "tabs-list" ? "tabs" : s))) {
    const tag = html.match(new RegExp(`<[a-z]+[^>]*data-slot="${slot}"[^>]*>`))?.[0];
    assert.ok(tag, `${slot} is not rendered`);
    const bg = (tag.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/).find((c) => /^bg-/.test(c));
    assert.ok(bg, `${slot} has no background class`);
    const selector = `.${escape(bg)}`;
    assert.ok(builtCss.includes(`${selector}{`) || builtCss.includes(`${selector},`), `${slot}: no CSS rule for ${bg}`);
  }
  // Logos, flags and mascots bring no theme tokens.
  if (used.some(([name]) => !/^(iso|logo|flag|mascot)-/.test(name))) {
    assert.match(builtCss, /--surface-3:\s*#25271f/, "built CSS lacks the dark --surface-3 value");
    assert.match(builtCss, /background-color:var\(--surface-3,var\(--accent\)\)/, "built CSS lacks the surface-3 background");
  }
  console.log(`install smoke OK: ${items.join(", ")}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  for (const [file, text] of restore) writeFileSync(file, text);
  if (!serverExited) server.kill("SIGTERM");
  rmSync(tmp, { recursive: true, force: true });
}
