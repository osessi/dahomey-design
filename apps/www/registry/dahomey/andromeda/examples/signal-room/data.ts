/**
 * signal-room, from Andromeda Legacy (https://aicanvas.me/design-systems/andromeda).
 * Copyright (c) 2026 AI Canvas. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// ============================================================
// SIGNAL ROOM DEMO DATA
// A music app re-interpreted as an audio transmission control
// room. Tracks are signal feeds, playlists are channels, the
// "now playing" card is the active transmission.
// ============================================================

import { Search } from "lucide-react";
import { Heart } from "lucide-react";
import { Archive } from "lucide-react";
import { LayoutGrid } from "lucide-react";
import { AudioWaveform as WaveSine } from "lucide-react";
import { RadioTower as Broadcast } from "lucide-react";

// ---- Sidebar nav ----
export const navItems = [
  { id: 'library',    label: 'Library',    icon: LayoutGrid      },
  { id: 'search',     label: 'Search',     icon: Search  },
  { id: 'channels',   label: 'Channels',   icon: Broadcast        },
  { id: 'waveforms',  label: 'Waveforms',  icon: WaveSine         },
  { id: 'favourites', label: 'Favourites', icon: Heart            },
  { id: 'archive',    label: 'Archive',    icon: Archive          },
];

// ---- Sidebar: pinned channels (replaces "Playlists" rail) ----
// `status` drives the channel's square status-dot colour — a live measurement
// (nominal = live, caution = hot, fault = offline), NOT decoration, so the
// coloured dots stay on the "colour is measurement" rule.
export const channels = [
  { id: 'chill-vibes',   code: 'CH-04', name: 'Chill Vibes',   tracks: 50,  bitrate: 320, status: 'nominal' },
  { id: 'morning-rush',  code: 'CH-07', name: 'Morning Rush',  tracks: 30,  bitrate: 320, status: 'caution' },
  { id: 'deep-focus',    code: 'CH-12', name: 'Deep Focus',    tracks: 100, bitrate: 256, status: 'fault'   },
  { id: 'road-trip',     code: 'CH-18', name: 'Road Trip',     tracks: 42,  bitrate: 320, status: 'nominal' },
  { id: 'liked-radio',   code: 'CH-21', name: 'Liked Radio',   tracks: 75,  bitrate: 256, status: 'nominal' },
] as const;

export type Channel = (typeof channels)[number];

// ---- Now Transmitting: hero readouts (replaces "Sound without limits") ----
// The ▲/▼ glyph reports the direction of the move; `polarity` says which
// direction is the good one, so the colour is a judgment rather than a repeat
// of the sign. Latency is the case that needs it: 1ms faster is a ▼ and an
// improvement, and colouring it red would teach the eye to distrust the red.
// The two `delta: 0` readouts are neutral by definition — no glyph, muted.
export const nowTransmittingStats = [
  { code: 'SIG-01', label: 'Signal',  value: '98',  unit: '%',    delta: 0.4,  deltaLabel: 'lock'    },
  { code: 'SIG-02', label: 'Bitrate', value: '320', unit: 'KBPS', delta: 0,    deltaLabel: 'stable'  },
  { code: 'SIG-03', label: 'Latency', value: '12',  unit: 'MS',   delta: -1,   polarity: 'lower-is-better' as const, deltaLabel: 'last 60s'},
  { code: 'SIG-04', label: 'Channel', value: '04',  unit: 'LIVE', delta: 0,    deltaLabel: 'nominal' },
];

// ---- "Made for you" → "Routines" (5 personalised mixes) ----
// Background images: cool-toned cosmic abstracts, AI-generated as a matched
// set, compressed to WebP and hosted on ImageKit (andromeda/signal-room/).
// Each card renders the image behind a small bottom-anchored scrim so the
// title/desc stay legible.
export const mixes = [
  { code: 'MIX-01', name: 'Your Mix',       desc: 'Updates daily', plays: '3.4k', signal: 92,
    image: '/demo-media/photos/kente-motifs.webp' },
  { code: 'MIX-02', name: 'Chill Mix',      desc: 'Updates daily', plays: '1.8k', signal: 84,
    image: '/demo-media/photos/ganvie-pirogue.webp' },
  { code: 'MIX-03', name: 'Focus Mix',      desc: 'Updates daily', plays: '5.1k', signal: 76,
    image: '/demo-media/photos/cotonou-fleurs.webp' },
  { code: 'MIX-04', name: 'New Music Mix',  desc: 'Updates daily', plays: '912',  signal: 68,
    image: '/demo-media/photos/ouidah-fresque.webp' },
];

export type Mix = (typeof mixes)[number];

// ---- Recent transmissions table (replaces "Jump back in") ----
export const recentTransmissions = [
  { id: 'REC-2041', track: 'Lumières du port', artist: 'Aïcha Bello',    duration: '3:20', plays: 142, peak: 86, last: 'T-02m' },
  { id: 'REC-2039', track: 'Tournesol',       artist: 'Yao Kouassi',   duration: '2:38', plays: 98,  peak: 74, last: 'T-14m' },
  { id: 'REC-2037', track: 'Pluie sur Ganvié', artist: 'Aïcha Bello',    duration: '3:35', plays: 211, peak: 91, last: 'T-32m' },
  { id: 'REC-2032', track: 'Vague de chaleur',      artist: 'Lagune Quartet', duration: '3:58', plays: 76,  peak: 68, last: 'T-1h'  },
  { id: 'REC-2028', track: 'Un autre matin',    artist: 'Sènan Houngbo',     duration: '4:04', plays: 184, peak: 82, last: 'T-2h'  },
  { id: 'REC-2024', track: 'En apesanteur',      artist: 'Mariam Diallo',      duration: '3:23', plays: 132, peak: 79, last: 'T-3h'  },
  { id: 'REC-2019', track: 'Comme avant',       artist: 'Kodjo Agbo',  duration: '2:47', plays: 168, peak: 84, last: 'T-4h'  },
];

export type Transmission = (typeof recentTransmissions)[number];

// ---- Output levels panel (replaces equalizer / volume meters) ----
export const channelLevels = [
  { name: 'Master Out',  status: 'nominal', value: 88  },
  { name: 'Sub Bass',    status: 'nominal', value: 64  },
  { name: 'Low Mid',     status: 'nominal', value: 78  },
  { name: 'High Mid',    status: 'caution', value: 92  },
  { name: 'Treble',      status: 'nominal', value: 70  },
  { name: 'Air',         status: 'nominal', value: 52  },
] as const;

export const levelStatusVariant = {
  nominal: 'accent',
  caution: 'warning',
  fault:   'fault',
} as const;

export const levelStatusLabel = {
  nominal: 'OK',
  caution: 'Hot',
  fault:   'Clip',
} as const;

export const levelProgressVariant = {
  nominal: 'default',
  caution: 'warning',
  fault:   'fault',
} as const;

// ---- Transport: currently playing track ----
export const nowPlaying = {
  track:    'Radio Aube',
  artist:   'Aïcha Bello',
  album:    'Radio Aube',
  duration: 221,     // 3:41
  elapsed:  87,      // 1:27
  code:     'TX-001',
  bitrate:  320,
  plays:    '2.1k',
};

// The normalized shape the bottom player consumes, whichever source (mix card
// or transmission row) was played.
export type PlayerTrack = {
  title: string;
  subtitle: string;
  code: string;
  cover: string | null;
  duration: number;
  plays: string | number;
};
