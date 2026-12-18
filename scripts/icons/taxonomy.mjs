/*
 * Shared taxonomy of the icon library: one list of categories (French and
 * English labels), the mapping of each set's own categories onto it, and rules
 * on the words of an icon's name for the icons a set does not classify.
 */

export const CATEGORIES = [
  { id: "fleches", fr: "Flèches", en: "Arrows" },
  { id: "interface", fr: "Interface", en: "Interface" },
  { id: "texte", fr: "Texte et édition", en: "Text and editing" },
  { id: "communication", fr: "Communication", en: "Communication" },
  { id: "medias", fr: "Médias et audio", en: "Media and audio" },
  { id: "fichiers", fr: "Fichiers et documents", en: "Files and documents" },
  { id: "appareils", fr: "Appareils", en: "Devices" },
  { id: "developpement", fr: "Développement et données", en: "Development and data" },
  { id: "design", fr: "Design", en: "Design" },
  { id: "commerce", fr: "Commerce et finance", en: "Commerce and finance" },
  { id: "graphiques", fr: "Graphiques", en: "Charts" },
  { id: "temps", fr: "Temps et calendrier", en: "Time and calendar" },
  { id: "securite", fr: "Sécurité", en: "Security" },
  { id: "personnes", fr: "Personnes", en: "People" },
  { id: "cartes", fr: "Cartes et voyages", en: "Maps and travel" },
  { id: "batiments", fr: "Maison et bâtiments", en: "Home and buildings" },
  { id: "transports", fr: "Transports", en: "Transport" },
  { id: "meteo", fr: "Météo", en: "Weather" },
  { id: "nature", fr: "Nature et animaux", en: "Nature and animals" },
  { id: "alimentation", fr: "Alimentation", en: "Food and drink" },
  { id: "sante", fr: "Santé et sciences", en: "Health and science" },
  { id: "sport", fr: "Sport et jeux", en: "Sport and games" },
  { id: "objets", fr: "Objets et outils", en: "Objects and tools" },
  { id: "formes", fr: "Formes et symboles", en: "Shapes and symbols" },
  { id: "caracteres", fr: "Lettres et chiffres", en: "Letters and numbers" },
  { id: "divers", fr: "Divers", en: "Other" },
];

/** Tabler's categories (from @tabler/icons/icons.json). */
export const TABLER_CATEGORIES = {
  Text: "texte",
  Development: "developpement",
  Math: "caracteres",
  Devices: "appareils",
  Health: "sante",
  Nature: "nature",
  Sport: "sport",
  Design: "design",
  System: "interface",
  Communication: "communication",
  Vehicles: "transports",
  Map: "cartes",
  Media: "medias",
  Letters: "caracteres",
  Symbols: "formes",
  Photography: "medias",
  Food: "alimentation",
  Games: "sport",
  Document: "fichiers",
  Buildings: "batiments",
  Arrows: "fleches",
  Badges: "formes",
  "E-commerce": "commerce",
  Animals: "nature",
  Computers: "appareils",
  Laundry: "objets",
  Extensions: "fichiers",
  Shapes: "formes",
  Numbers: "caracteres",
  Charts: "graphiques",
  Electrical: "appareils",
  Weather: "meteo",
  Database: "developpement",
  Currencies: "commerce",
  Gender: "personnes",
  "Version control": "developpement",
  Gestures: "personnes",
  Logic: "developpement",
  Mood: "personnes",
  Zodiac: "formes",
};

/** Phosphor's categories, most specific first (an icon may have several). */
export const PHOSPHOR_CATEGORIES = [
  ["arrows", "fleches"],
  ["weather", "meteo"],
  ["people", "personnes"],
  ["health & wellness", "sante"],
  ["games", "sport"],
  ["maps & travel", "cartes"],
  ["media", "medias"],
  ["communications", "communication"],
  ["editor", "texte"],
  ["design", "design"],
  ["technology & development", "developpement"],
  ["finances", "commerce"],
  ["commerce", "commerce"],
  ["nature", "nature"],
  ["office", "fichiers"],
  ["objects", "objets"],
  ["system", "interface"],
];

/** Iconoir's categories (from its Iconify metadata). */
export const ICONOIR_CATEGORIES = {
  "3D Editor": "design",
  Actions: "interface",
  Activities: "sport",
  Animals: "nature",
  Animations: "interface",
  Audio: "medias",
  Buildings: "batiments",
  Business: "commerce",
  Clothing: "objets",
  Cloud: "developpement",
  Communication: "communication",
  Connectivity: "appareils",
  Database: "developpement",
  "Design Tools": "design",
  Development: "developpement",
  Devices: "appareils",
  Docs: "fichiers",
  Editor: "texte",
  Emojis: "personnes",
  Finance: "commerce",
  Food: "alimentation",
  Gaming: "sport",
  Gestures: "personnes",
  Git: "developpement",
  Health: "sante",
  Home: "batiments",
  Identity: "personnes",
  Layout: "interface",
  Maps: "cartes",
  Music: "medias",
  Nature: "nature",
  Navigation: "fleches",
  Organization: "temps",
  "Photos and Videos": "medias",
  Science: "sante",
  Security: "securite",
  Shapes: "formes",
  Shopping: "commerce",
  Social: "communication",
  System: "interface",
  Tools: "objets",
  Transport: "transports",
  Typography: "texte",
  Users: "personnes",
  Weather: "meteo",
};

/** Words of icon names, by category. A word belongs to the first category that lists it. */
const WORDS = {
  fleches:
    "between flow sorting split iteration arrow arrows chevron chevrons caret carets corner undo redo refresh rotate rotate-ccw repeat shuffle swap reload direction directions navigation navigate move forward backward back reply-all fold unfold collapse expand maximize minimize shrink sort import export upward downward exchange transfer up down left right",
  securite:
    "cctv lock locks unlock key keys shield shields password fingerprint vault safe passkey security incognito spy siren firewall encrypted otp keyhole guard police",
  temps: "appointment clock clocks time timer alarm hourglass calendar calendars date schedule stopwatch history agenda deadline",
  graphiques: "bars chart charts graph analytics trending trend presentation pie statistics stats diagram gauge kpi sankey scatter",
  meteo:
    "air uv solar zap sun sunrise sunset moon cloud clouds cloudy rain rainy snow snowflake wind windy storm thunder lightning umbrella thermometer temperature haze fog foggy tornado hurricane rainbow humidity sunny celsius fahrenheit drizzle hail meteor eclipse",
  personnes:
    "touch tap finger drag hold grip shaka victory id customer doctor-user user users person people profile account avatar man woman men women baby child children kid face smile smiley emoji mood happy sad angry laugh wink frown meh hand hands thumbs thumb gender male female wheelchair accessibility team group identity body walk walking pray handshake beard friends family student teacher",
  communication:
    "telephone bubbles online live message messages chat chats mail mails email emails inbox send phone call calls voicemail at share reply comment comments speech bubble megaphone announcement bell bells notification notifications rss broadcast contact contacts address envelope postcard mailbox letter outbox forward-email",
  medias:
    "clef play pause stop record music audio volume speaker headphones headset mic microphone video videos film camera image images photo photos gallery album radio podcast disc cd vinyl cassette skip rewind playlist subtitles captions clapperboard movie movies piano guitar drum sound waveform equalizer airplay cast picture aperture polaroid shutter tv youtube media",
  fichiers:
    "task audit file files folder folders document documents paper page pages archive clipboard paperclip attachment note notes notebook book books library newspaper report sticky scroll save floppy download upload certificate license pdf csv zip invoice-file blueprint",
  appareils:
    "touchpad earbuds airpod airpods microchip simcard circuit device devices smartphone mobile tablet laptop computer monitor desktop screen display keyboard mouse printer scanner cpu chip memory harddrive hard-drive usb plug battery bluetooth wifi router cable watch smartwatch gamepad joystick webcam projector remote calculator socket sim nfc lamp lightbulb bulb flashlight antenna satellite radar signal ethernet modem hdmi sd power power-off",
  developpement:
    "ai artificial blockchain structure root web jsx diff test code codes terminal bug bugs git branch commit merge pull database server servers api braces brackets binary webhook variable function regex sql json html css js webhook sitemap workflow blocks component components puzzle container debug schema dns qr qrcode qr-code robot bot brain cloud-upload network hierarchy cube cubes stack layers-stack plugin source repository",
  design:
    "stroke border margin ratio scale flip mirror keyframe keyframes distribute pathfinder spline squircle resize stretch ungroup rectangle line axis mask palette brush paint paintbrush pen-tool pipette eyedropper color colors swatch swatches layers layer crop frame artboard vector bezier ruler blend contrast spray eraser lasso magic wand sparkles sticker stamp figure brightness shadow gradient pantone",
  commerce:
    "delivery gold banknote atm mining shopping cart basket bag store shop storefront credit wallet cash money coin coins currency dollar euro pound yen rupee bitcoin bank receipt invoice ticket tickets gift percent discount sale barcode package payment pay piggy briefcase handshake-deal landmark tag tags price coupon",
  cartes:
    "map maps pin location navigation compass globe earth world route signpost milestone tent luggage suitcase passport gps locate route-off direction-sign road trail mountain-flag",
  batiments:
    "gate cabinet blinds curtains desk bookshelf heater city home house building buildings school hospital church castle factory warehouse hotel door bed bath bathtub shower sofa couch chair armchair fence garage stairs elevator fireplace toilet sink tower bridge barn igloo cabin mosque temple",
  transports:
    "ev car cars bus bike bicycle motorbike motorcycle scooter truck train tram plane airplane ship boat sailboat rocket helicopter taxi fuel gas charging parking traffic anchor tractor ambulance caravan wheel steering engine tire subway ferry drone sleigh",
  nature:
    "recycle shrub water tree trees leaf leaves flower flowers plant plants sprout seedling cactus palm forest mountain mountains waves flame fire animal animals cat dog bird fish butterfly rabbit turtle snail squirrel paw feather shell shrimp horse cow pig sheep panda rat snake spider worm whale dolphin bee ant owl duck dove bone clover mushroom acorn nut seed grass volcano",
  alimentation:
    "bean hop restaurant dish glass food apple banana cherry grape grapes carrot pizza burger sandwich coffee cup mug tea beer wine bottle milk cake cookie candy ice-cream icecream popsicle croissant bread egg salad soup chef utensils fork spoon chopsticks cooking oven microwave fridge refrigerator pot pan grill barbecue lemon citrus strawberry avocado pepper chili cheese meat ham beef drumstick popcorn donut lollipop dessert bowl cocktail martini juice soda sushi taco noodles hamburger hotdog cupcake kettle wheat vegan",
  sante:
    "soap chemistry doctor saturn asteroid astronaut alien health heartbeat pulse medical medicine pill pills capsule syringe vaccine stethoscope bandage dna virus bacteria microscope flask test-tube beaker atom lungs tooth dental ear first-aid blood emergency science lab experiment molecule magnet radiation biohazard physics telescope orbit planet",
  sport:
    "weight workout laurel hockey badminton quiz sport sports ball football soccer basketball baseball volleyball tennis golf swimming swim run running dumbbell barbell trophy medal award target game games dice dices chess cards racket skate ski surf kayak yoga gym whistle podium karate boxing archery bowling fishing hiking",
  objets:
    "dress cap underpants wardrobe towel cigarette sword anvil tool tools hammer wrench screwdriver drill saw axe shovel scissors pushpin glasses sunglasses shirt tshirt clothes hanger shoe shoes hat crown gem ring backpack box candle broom bucket vase toy balloon party confetti binoculars needle sewing tape construction crane barrier bell-ringing iron",
  formes:
    "shape shapes circle circles square squares triangle triangles hexagon octagon pentagon diamond star stars heart hearts sparkle spade club rhombus oval ellipse cone cylinder pyramid sphere infinity asterisk hash slash dot dots point badge badges flag flags zodiac peace symbol",
  caracteres: "tally two three four letter letters alphabet number numbers numeric abc capital lowercase uppercase roman math sigma pi omega alpha beta",
  texte:
    "text type typography bold italic underline strikethrough heading pilcrow quote align indent outdent font case spell pen pencil edit highlighter subscript superscript wrap baseline paragraph signature list-ordered translate language languages",
  interface:
    "tick unlink loading progress remove add menu settings setting cog gear toggle check checks checkbox x close plus minus search filter filters sliders slider adjustments list grid layout panel sidebar app apps window dots ellipsis loader spinner login logout log-in log-out info help alert warning error eye zoom focus scan tab tabs cursor pointer click link external trash delete copy bookmark bookmarks columns rows table kanban dashboard ban command option keyboard-shortcut select fullscreen accessibility-off circle-off hide view more category categories label",
};

/** Words that only describe a container ("circle-check"): the next word decides. */
const CONTAINERS = new Set(["circle", "square", "squares", "badge", "octagon", "hexagon", "rectangle", "box", "round", "rounded", "outline", "solid", "simple", "alt", "big", "small"]);

const WORD_TO_CATEGORY = new Map();
for (const [category, words] of Object.entries(WORDS)) {
  for (const word of words.split(/\s+/)) if (!WORD_TO_CATEGORY.has(word)) WORD_TO_CATEGORY.set(word, category);
}

export const tokens = (name) => name.toLowerCase().split(/[-_\s]+/).filter(Boolean);

/** Category of a name's leading word (skipping container words), or null. */
export function leadingCategory(name) {
  const words = tokens(name);
  for (let i = 0; i < words.length; i++) {
    const pair = i + 1 < words.length ? `${words[i]}-${words[i + 1]}` : null;
    if (pair && WORD_TO_CATEGORY.has(pair)) return WORD_TO_CATEGORY.get(pair);
    if (CONTAINERS.has(words[i]) && i + 1 < words.length) continue;
    return WORD_TO_CATEGORY.get(words[i]) ?? null;
  }
  return null;
}

/** Category of any word of a name, or null. */
export function anyWordCategory(name) {
  for (const word of tokens(name)) {
    const category = WORD_TO_CATEGORY.get(word);
    if (category) return category;
  }
  return null;
}

/*
 * Brand logos are left out: they are trademarks of their owners, whatever the
 * set's licence, and a restyled logo is no longer its official form. Three
 * signals: the sets' own metadata (build.mjs: Phosphor "brands", Iconoir
 * "Social", Tabler "Brand"), the name patterns below, and this denylist of
 * companies, products, services, languages and frameworks. A name matches when
 * one of its words, or two or three adjacent words joined ("java-script" →
 * "javascript", "html-5" → "html5"), is listed. Reviewed by hand against every
 * name outside the generic vocabulary of the sets (see the commit message).
 */
const BRANDS = new Set(
  `
  adobe airbnb alipay amazon amex amie android angular apple-arcade apple-books apple-finder apple-intelligence apple-mac
  apple-maps apple-music apple-news apple-pay apple-podcasts apple-shortcuts apple-stocks apple-swift apple-tv
  apple-vision apple-wallet apple-watch appstore asana astro aws azure bebo behance bilibili bing bitbucket blogger
  bluesky bootstrap brandfetch capcut castbox chatgpt chrome chromium chrysler claude clickup codepen codesandbox
  coinbase confluence copilot css3 datev deepseek deezer deno devto deviantart digg discord docker dribbble dropbox
  envato ethereum-logo facebook facetime figma finn firebase firefox fiverr flaticon flickr flutter forrst foursquare
  framer gameboy gatsby ghost-logo gitbook github gitlab gmail gnome golang google graphql grok groww
  hackerrank hangout hashnode html5 hugeicons iconjar iconoir illustrator imo instagram invision ipod java
  javascript jira kickstarter kimi klarna kofi kotlin kubernetes laravel leetcode linear-app linkedin linux loom
  lottiefiles mastercard mastodon messenger meta microsoft miro mistral mollie mongodb myna mymind mysql netflix
  nextjs nike nintendo nodejs notion npm nuxt nytimes openai openvpn opera outlook patreon paypal payoneer peerlist
  perplexity pexels photoshop php picasa pinterest playstation playstore plaxo pnpm polarsh postgresql
  prisma producthunt python qq quora qwen react reddit redis remix replit roblox rubik rubiks rust-logo safari sass
  scribd shadcn shopify shutterstock siri skool skype slack slideshare snapchat solidjs soundcloud spotify
  squarespace stackoverflow steam-logo stripe stumbleupon supabase supermario svelte swarm swift-logo tailwind
  tailwindcss teams-logo teamviewer telegram tetris threads tiktok tiltify tinder trello tumblr twitch twitter
  typescript uber unity unsplash upwork usdt vercel viber vimeo visa visualstudio vite vk vue w3schools wattpad waze
  webflow webpack wechat weibo whatsapp wikipedia windows wise wix wordpress wps xbox xing yandex yarn yelp youtube
  zoom-logo
  `.split(/\s+/).filter(Boolean),
);

/** Brands spelt over several words of a name ("java-script", "html-5", "chat-gpt"). */
const JOINED = new Set(
  "javascript html5 css3 chatgpt kofi w3schools visualstudio supermario nytimes polarsh openvpn mastercard playstore appstore producthunt stackoverflow devto".split(" "),
);

/** Whole names that are logos, though their words are generic elsewhere ("pocket-knife", "signal-medium"). */
const BRAND_NAMES = new Set([
  "medium", "medium-square", "article-medium", "pocket", "sketch", "threads-ellipse", "threads-rectangle", "google-gemini",
]);

/** Names that are a logo in one set only: Iconoir's "x" is the X logo, Lucide's is a cross. */
const SET_BRAND_NAMES = { iconoir: new Set(["x"]) };

export function isBrand(name, set = "") {
  if (BRAND_NAMES.has(name) || SET_BRAND_NAMES[set]?.has(name)) return true;
  if (name.startsWith("brand-") || /(^|-)logo(-|$)/.test(name)) return true;
  const words = tokens(name);
  if (words.some((w) => BRANDS.has(w))) return true;
  for (let size = 2; size <= 3; size++) {
    for (let i = 0; i + size <= words.length; i++) {
      const part = words.slice(i, i + size);
      if (BRANDS.has(part.join("-")) || JOINED.has(part.join(""))) return true;
    }
  }
  return false;
}
