// Demo pictures: stock photos a source links to (Unsplash, Pexels, Pixabay, picsum, image CDNs)
// are not used. Each one is swapped for one of Dahomey's own renders, composed as WebP in
// apps/www/public/demo-media/render-*.webp (3D objects and bots). The same URL always gets the
// same render, so an import is stable. Stock videos have no stand-in: the caller drops the item.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../../../apps/www/public/demo-media");
let pool = null;
const renders = () => (pool ??= readdirSync(dir).filter((f) => /^render-.+\.webp$/.test(f)).sort());

const HOSTS = "images\\.unsplash\\.com|plus\\.unsplash\\.com|source\\.unsplash\\.com|unsplash\\.com|images\\.pexels\\.com|cdn\\.pixabay\\.com|pixabay\\.com|picsum\\.photos|res\\.cloudinary\\.com|img\\.freepik\\.com|ik\\.imagekit\\.io|upload\\.wikimedia\\.org|i\\.pravatar\\.cc|randomuser\\.me|images\\.ctfassets\\.net|framerusercontent\\.com|fonts\\.gstatic\\.com/s/e/notoemoji";
const PICTURE = new RegExp(`https?://(?:${HOSTS})/[^"'\`\\s)]*`, "g");
const VIDEO = /https?:\/\/[^"'`\s)]+\.(?:mp4|webm|mov)(?:\?[^"'`\s)]*)?|https?:\/\/videos\.pexels\.com\/[^"'`\s)]*|https?:\/\/res\.cloudinary\.com\/[^"'`\s)]*\/video\/[^"'`\s)]*/;

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The stock video a file plays, if any (no stand-in exists for it). */
export const stockVideo = (code) => code.match(VIDEO)?.[0] ?? null;

/** The Dahomey render that stands in for a picture (the same one for the same key). */
export function renderFor(key) {
  const list = renders();
  return `/demo-media/${list[hash(key) % list.length]}`;
}

/** The file with every stock picture swapped for a Dahomey render. */
export function swapPictures(code) {
  return code.replace(PICTURE, (url) => (/\.(mp4|webm|mov)(\?|$)/.test(url) || /\/video\//.test(url) ? url : renderFor(url)));
}

/** What each render shows, for alt text (site copy is French). */
const SUBJECTS = {
  bell: "une cloche", "bot-android": "un bot androïde", "bot-blob": "un bot goutte", "bot-capsule": "un bot capsule", "bot-cube": "un bot cube",
  "bot-drone": "un bot drone", "bot-kinetic": "un bot cinétique", "bot-monitor": "un bot écran", "bot-orb": "un bot orbe", bulb: "une ampoule",
  calabash: "une calebasse", camera: "un appareil photo", controller: "une manette", cowrie: "un cauri", cup: "une tasse", djembe: "un djembé",
  envelope: "une enveloppe", "fa-sign": "un signe du Fâ", gift: "un cadeau", headphones: "un casque audio", hut: "une case", jar: "une jarre",
  kora: "une kora", laptop: "un ordinateur portable", magnifier: "une loupe", mask: "un masque", microphone: "un microphone", mouse: "une souris",
  orb: "un orbe", padlock: "un cadenas", plant: "une plante en pot", rocket: "une fusée", rosette: "une rosette", smartphone: "un smartphone",
  speaker: "une enceinte", stool: "un tabouret", trophy: "un trophée", watch: "une montre",
};

/** Alt text for a render path: « Rendu 3D Dahomey : une kora ». */
export function renderAlt(src) {
  const name = src.match(/render-([\w-]+)\.webp/)?.[1];
  return name && SUBJECTS[name] ? `Rendu 3D Dahomey : ${SUBJECTS[name]}` : "Rendu 3D Dahomey";
}

/** Every alt text sitting next to a render (same object literal or same tag) describes that render. */
export function altsForRenders(code) {
  const RENDER = /\/demo-media\/render-[\w-]+\.webp/;
  const fix = (chunk) => {
    const src = chunk.match(RENDER)?.[0];
    if (!src) return chunk;
    return chunk.replace(/(\balt\s*:\s*)(["'`])(?:(?!\2)[^\\]|\\.)*\2/g, (m, head) => `${head}${JSON.stringify(renderAlt(src))}`).replace(/(\balt=)(["'])[^"']*\2/g, (m, head) => `${head}${JSON.stringify(renderAlt(src))}`);
  };
  // A picture tag whose source is computed (a scene, a gallery entry) shows a render too: a generic alt.
  const computed = (tag) => (/\b(?:src|cover)=\{/.test(tag) && !RENDER.test(tag) ? tag.replace(/(\balt=)(["'])[^"']*\2/, '$1"Rendu 3D Dahomey"') : tag);
  // A JSX opening tag, attributes and {…} values included (arrows inside braces do not end it).
  const TAG = /<[A-Za-z][\w.]*(?:\s+[\w-]+(?:=(?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}))?)*\s*\/?>/g;
  return code.replace(/\{[^{}]*\}/g, fix).replace(TAG, (tag) => (/\balt=/.test(tag) ? computed(fix(tag)) : tag));
}

/** The alt text of every render, as a table a component can read at run time. */
export const renderAltTable = () => Object.fromEntries(renders().map((f) => [`/demo-media/${f}`, renderAlt(f)]));
