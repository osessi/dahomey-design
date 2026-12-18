/*
 * The fonts the « Typographie » page lets people try, self-hosted by next/font
 * (SIL Open Font License 1.1). Not preloaded: a face downloads only once the
 * preview uses it. Geist and Geist Mono are the site's own (app/layout.tsx).
 */
import { Figtree, IBM_Plex_Mono, IBM_Plex_Sans, Inter, JetBrains_Mono, Lora, Manrope, Newsreader, Source_Serif_4 } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false, display: "swap" });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-ibm-plex-sans", weight: ["400", "500", "600"], preload: false, display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", preload: false, display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", preload: false, display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", preload: false, display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", preload: false, display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", preload: false, display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", preload: false, display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-ibm-plex-mono", weight: ["400", "500"], preload: false, display: "swap" });

/** The classes that define every font variable, for the element that holds the preview. */
export const FONT_VARIABLES = [inter, plexSans, figtree, manrope, sourceSerif, newsreader, lora, jetbrains, plexMono].map((f) => f.variable).join(" ");
