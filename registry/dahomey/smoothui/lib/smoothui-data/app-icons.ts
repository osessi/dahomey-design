/**
 * Data, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

/**
 * macOS application icons, for any demo that shows a row of apps — the dock
 * above all. Real icons rather than invented squares, because a dock only reads
 * as a dock when the icons are ones you recognise.
 *
 * Served from ImageKit at 512px; request the size you render, keeping PNG so the
 * rounded corners stay transparent: \`?tr=w-128\`.
 *
 * These are Apple’s marks, used here to illustrate the components. Fine for
 * demos on our own site; think twice before making one a shipped default in a
 * component the registry distributes.
 */

export interface AppIcon {
  /** Slug, and the filename. Stable — safe to use as a React key. */
  id: string;
  name: string;
  src: string;
}

export const appIcons: AppIcon[] = [
  {
    id: "activity-monitor",
    name: "Activity Monitor",
    src: "/demo-media/render-bot-android.webp",
  },
  {
    id: "airport-utility",
    name: "Airport Utility",
    src: "/demo-media/render-smartphone.webp",
  },
  {
    id: "app-store",
    name: "App Store",
    src: "/demo-media/render-controller.webp",
  },
  {
    id: "apple-configurator",
    name: "Apple Configurator",
    src: "/demo-media/render-jar.webp",
  },
  {
    id: "apple-developer",
    name: "Apple Developer",
    src: "/demo-media/render-rosette.webp",
  },
  {
    id: "apple-remote-desktop",
    name: "Apple Remote Desktop",
    src: "/demo-media/render-cowrie.webp",
  },
  {
    id: "audio-midi-setup",
    name: "Audio MIDI Setup",
    src: "/demo-media/render-camera.webp",
  },
  {
    id: "automator",
    name: "Automator",
    src: "/demo-media/render-bot-monitor.webp",
  },
  {
    id: "bluetooth-file-exchange",
    name: "Bluetooth File Exchange",
    src: "/demo-media/render-hut.webp",
  },
  {
    id: "books",
    name: "Books",
    src: "/demo-media/render-headphones.webp",
  },
  {
    id: "calculator",
    name: "Calculator",
    src: "/demo-media/render-stool.webp",
  },
  {
    id: "calendar",
    name: "Calendar",
    src: "/demo-media/render-mouse.webp",
  },
  {
    id: "chess",
    name: "Chess",
    src: "/demo-media/render-bot-capsule.webp",
  },
  {
    id: "clock",
    name: "Clock",
    src: "/demo-media/render-camera.webp",
  },
  {
    id: "colorsync-utility",
    name: "ColorSync Utility",
    src: "/demo-media/render-bot-kinetic.webp",
  },
  {
    id: "compressor-encode-media",
    name: "Compressor",
    src: "/demo-media/render-magnifier.webp",
  },
  {
    id: "console",
    name: "Console",
    src: "/demo-media/render-bot-cube.webp",
  },
  {
    id: "contacts",
    name: "Contacts",
    src: "/demo-media/render-trophy.webp",
  },
  {
    id: "dictionary",
    name: "Dictionary",
    src: "/demo-media/render-camera.webp",
  },
  {
    id: "digital-color-meter",
    name: "Digital Color Meter",
    src: "/demo-media/render-bot-drone.webp",
  },
  {
    id: "disk-utility",
    name: "Disk Utility",
    src: "/demo-media/render-cowrie.webp",
  },
  {
    id: "facetime",
    name: "FaceTime",
    src: "/demo-media/render-stool.webp",
  },
  {
    id: "final-cut-pro-create-video",
    name: "Final Cut Pro",
    src: "/demo-media/render-watch.webp",
  },
  {
    id: "find-my",
    name: "Find My",
    src: "/demo-media/render-djembe.webp",
  },
  {
    id: "grapher",
    name: "Grapher",
    src: "/demo-media/render-speaker.webp",
  },
  {
    id: "imovie",
    name: "iMovie",
    src: "/demo-media/render-orb.webp",
  },
  {
    id: "keynote-design-presentations",
    name: "Keynote",
    src: "/demo-media/render-djembe.webp",
  },
  {
    id: "logic-pro-make-music",
    name: "Logic Pro",
    src: "/demo-media/render-bot-orb.webp",
  },
  {
    id: "mainstage-perform-live",
    name: "MainStage",
    src: "/demo-media/render-cowrie.webp",
  },
  {
    id: "mainstage",
    name: "Mainstage",
    src: "/demo-media/render-controller.webp",
  },
  {
    id: "migration-assistant",
    name: "Migration Assistant",
    src: "/demo-media/render-bot-cube.webp",
  },
  {
    id: "motion-animate-effects",
    name: "Motion",
    src: "/demo-media/render-trophy.webp",
  },
  {
    id: "numbers-make-spreadsheets",
    name: "Numbers",
    src: "/demo-media/render-bot-kinetic.webp",
  },
  {
    id: "pages-create-documents",
    name: "Pages",
    src: "/demo-media/render-stool.webp",
  },
  {
    id: "photos",
    name: "Photos",
    src: "/demo-media/render-gift.webp",
  },
  {
    id: "pixelmator-pro-edit-images",
    name: "Pixelmator Pro",
    src: "/demo-media/render-bell.webp",
  },
  {
    id: "podcasts",
    name: "Podcasts",
    src: "/demo-media/render-bot-blob.webp",
  },
  {
    id: "preview",
    name: "Preview",
    src: "/demo-media/render-camera.webp",
  },
  {
    id: "print-center",
    name: "Print Center",
    src: "/demo-media/render-envelope.webp",
  },
  {
    id: "quicktime",
    name: "QuickTime Player",
    src: "/demo-media/render-smartphone.webp",
  },
  {
    id: "reminders",
    name: "Reminders",
    src: "/demo-media/render-speaker.webp",
  },
  {
    id: "safari",
    name: "Safari",
    src: "/demo-media/render-bot-android.webp",
  },
  {
    id: "screen-sharing",
    name: "Screen Sharing",
    src: "/demo-media/render-plant.webp",
  },
  {
    id: "screenshot",
    name: "Screenshot",
    src: "/demo-media/render-bot-capsule.webp",
  },
  {
    id: "script-editor",
    name: "Script Editor",
    src: "/demo-media/render-kora.webp",
  },
  {
    id: "shortcuts",
    name: "Shortcuts",
    src: "/demo-media/render-rosette.webp",
  },
  {
    id: "siri",
    name: "Siri",
    src: "/demo-media/render-microphone.webp",
  },
  {
    id: "stickies",
    name: "Stickies",
    src: "/demo-media/render-bot-kinetic.webp",
  },
  {
    id: "stocks",
    name: "Stocks",
    src: "/demo-media/render-controller.webp",
  },
  {
    id: "system-information",
    name: "System Information",
    src: "/demo-media/render-bot-drone.webp",
  },
  {
    id: "system-settings",
    name: "System Settings",
    src: "/demo-media/render-envelope.webp",
  },
  {
    id: "terminal",
    name: "Terminal",
    src: "/demo-media/render-djembe.webp",
  },
  {
    id: "testflight",
    name: "TestFlight",
    src: "/demo-media/render-djembe.webp",
  },
  {
    id: "textedit",
    name: "TextEdit",
    src: "/demo-media/render-envelope.webp",
  },
  {
    id: "time-machine",
    name: "Time Machine",
    src: "/demo-media/render-controller.webp",
  },
  {
    id: "tips",
    name: "Tips",
    src: "/demo-media/render-mouse.webp",
  },
  {
    id: "voice-memos",
    name: "Voice Memos",
    src: "/demo-media/render-mouse.webp",
  },
  {
    id: "voiceover-utility",
    name: "VoiceOver Utility",
    src: "/demo-media/render-controller.webp",
  },
  {
    id: "weather",
    name: "Weather",
    src: "/demo-media/render-camera.webp",
  },
];

export const appIconById = (id: string): AppIcon | undefined =>
  appIcons.find((icon) => icon.id === id);

/** The dock cast: recognisable, and in the order macOS ships them. */
export const dockIcons: AppIcon[] = [
  "safari",
  "photos",
  "podcasts",
  "calendar",
  "contacts",
  "reminders",
  "facetime",
  "app-store",
  "system-settings",
]
  .map((id) => appIconById(id))
  .filter((icon): icon is AppIcon => icon !== undefined);
