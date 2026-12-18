import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* 24×24 stroke icons drawn for the docs shell (1.75 stroke, round caps). */
const PATHS = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5V21H3z" />
      <path d="M9 21v-6h6v6" />
    </>
  ),
  book: (
    <>
      <path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" />
      <path d="M4 16a4 4 0 0 1 4-4h10" />
    </>
  ),
  term: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3M13 15h4" />
    </>
  ),
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.6 0-1.2-1-1.6-1-2.7 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),
  btn: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="3" />
      <path d="M8 12h8" />
    </>
  ),
  input: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M7 10v4" />
    </>
  ),
  toggle: (
    <>
      <rect x="2" y="7" width="20" height="10" rx="5" />
      <circle cx="16" cy="12" r="3" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
    </>
  ),
  table: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 4v16" />
    </>
  ),
  dialog: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M8 15h8" />
    </>
  ),
  avatar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="10" r="3" />
      <path d="M6.5 18a6 6 0 0 1 11 0" />
    </>
  ),
  loader: <path d="M12 3a9 9 0 1 0 9 9" />,
  layout: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  text: <path d="M5 6V4h14v2M12 4v16M9 20h6" />,
  wave: <path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-2.5 5-1" />,
  icons: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <circle cx="17.5" cy="17.5" r="3.5" />
    </>
  ),
  orb: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 10.5v2M14.5 10.5v2" />
    </>
  ),
  fa: <path d="M5 5h3M5 10h3M5 15h3M5 20h3M15 5h4M15 10h1M18 10h1M15 15h4M15 20h1M18 20h1" />,
  gh: (
    <path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  ),
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  check: <path d="m5 12 4 4 10-10" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" />,
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </>
  ),
  chev: <path d="m8 9 4-4 4 4M8 15l4 4 4-4" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  copy: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  enter: <path d="M20 5v6a3 3 0 0 1-3 3H5m4-4-4 4 4 4" />,
  // Sidebar entries each have their own icon (see lib/site/nav.test.ts).
  plug: <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4" />,
  textarea: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9h10M7 13h6M17 17l-2 0M17 17v-2" />
    </>
  ),
  checkbox: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  radio: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
    </>
  ),
  faAvatar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 8h1.5M8.5 12h1.5M8.5 16h1.5M14 8h1.5M14 12h.4M15.1 12h.4M14 16h1.5" />
    </>
  ),
  tabs: (
    <>
      <path d="M3 20V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h8a2 2 0 0 1 2 2v9z" />
      <path d="M11 5h4a2 2 0 0 1 2 2v2" />
    </>
  ),
  accordion: (
    <>
      <rect x="3" y="3" width="18" height="5" rx="1.5" />
      <rect x="3" y="10" width="18" height="11" rx="1.5" />
      <path d="M7 14h10M7 17h6" />
    </>
  ),
  kbd: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8" />
    </>
  ),
  tooltip: (
    <>
      <path d="M4 4h16v11h-6l-2 3-2-3H4z" />
      <path d="M8 9.5h8" />
    </>
  ),
  toast: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
      <path d="M10 21h4" />
    </>
  ),
  bot: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <path d="M12 8V4M9.5 13v1.5M14.5 13v1.5M2 13v3M22 13v3" />
    </>
  ),
  botAvatar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <rect x="7.5" y="9.5" width="9" height="7" rx="2" />
      <path d="M12 9.5V7M10.5 13v.5M13.5 13v.5" />
    </>
  ),
  shapes: (
    <>
      <circle cx="7.5" cy="7.5" r="4" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
      <path d="M17 3l4 7h-8zM3 21l4.5-8 4.5 8z" />
    </>
  ),
  edge: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M3 10V8a5 5 0 0 1 5-5h2" />
    </>
  ),
  cube: (
    <>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </>
  ),
  faSigns: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7 7h2M7 10h2M7 13h2M7 16h2M15 7h2M15 10h.5M16.5 10h.5M15 13h2M15 16h.5M16.5 16h.5" />
    </>
  ),
  logo: (
    <>
      <path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z" />
      <path d="M9 9v6h6" />
    </>
  ),
  flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  flagCircle: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M4 12h16" />
    </>
  ),
  bot3d: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M5 12c2 1.6 4.4 2.4 7 2.4s5-.8 7-2.4" />
      <path d="M9.5 10.5h.01M14.5 10.5h.01" />
    </>
  ),
  model3d: (
    <>
      <circle cx="12" cy="10" r="5.5" />
      <path d="M3.5 11.5c1.8 1.9 5 3 8.5 3s6.7-1.1 8.5-3" />
      <path d="M8.5 20.5h7" />
    </>
  ),
  motion: (
    <>
      <circle cx="15.5" cy="12" r="5" />
      <path d="M3 9h4.5M2 12h5.5M3 15h4.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3v4M15.5 3v4M8 14h3v3H8z" />
    </>
  ),
  assistant: (
    <>
      <path d="M4.5 17.5V7.5A2.5 2.5 0 0 1 7 5h10a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5H8.5l-4 3Z" />
      <path d="M9 9.5v3M12 8.5v5M15 10v2" />
    </>
  ),
  chart: (
    <>
      <path d="M4 4v16h16" />
      <path d="M8 16v-4M12 16V8M16 16v-6M20 16V6" />
    </>
  ),
  signature: (
    <>
      <path d="M3.5 15.5c2.6-1.6 3.8-7.5 6-7.5 1.9 0-.7 7.2 1.3 7.2 1.4 0 2.1-2.8 3.4-2.8 1.1 0 .9 2.1 2.2 2.1.9 0 1.7-.6 2.6-1.2" />
      <path d="M3.5 20h17" />
    </>
  ),
  blocks: (
    <>
      <path d="M4 4h16v4H4zM4 11h7v9H4z" />
      <path d="m16.5 12.5 3 3-3 3-3-3z" />
    </>
  ),
  atlas: (
    <>
      <path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.75" />
      <path d="M5 6v12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75V6M5 12c0 1.5 3.1 2.75 7 2.75s7-1.25 7-2.75" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  dots: (
    <>
      <circle cx="6" cy="6" r="1.25" />
      <circle cx="12" cy="6" r="1.25" />
      <circle cx="18" cy="6" r="1.25" />
      <circle cx="6" cy="12" r="1.25" />
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="18" cy="12" r="1.25" />
      <circle cx="6" cy="18" r="1.25" />
      <circle cx="12" cy="18" r="1.25" />
      <circle cx="18" cy="18" r="1.25" />
    </>
  ),
  hairline: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="5" />
      <path d="M7 12h3.5c1.5 0 2-1.5 3.5-1.5s2 1.5 3 1.5" />
    </>
  ),
  mascot: (
    <>
      <path d="M6.2 9.2 5 4.5l4.3 2.3M17.8 9.2 19 4.5l-4.3 2.3" />
      <path d="M12 6.4c4.7 0 8 3.1 8 7.1 0 3.9-3.6 6.5-8 6.5s-8-2.6-8-6.5c0-4 3.3-7.1 8-7.1z" />
      <path d="M9.3 12.6v.9M14.7 12.6v.9M10.8 15.6c.7.5 1.7.5 2.4 0" />
    </>
  ),
  helpmarq: (
    <>
      <path d="M5 20V9a7 7 0 0 1 14 0v11" />
      <path d="M9 20v-6h6v6M3 20h18" />
    </>
  ),
  glint: <path d="M12 3c.6 4.2 1.8 5.4 6 6-4.2.6-5.4 1.8-6 6-.6-4.2-1.8-5.4-6-6 4.2-.6 5.4-1.8 6-6zM18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z" />,
  uilayouts: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M10 9v11M10 14.5h11" />
    </>
  ),
  evilcharts: (
    <>
      <path d="M4 4v16h16" />
      <path d="M8 16v-3M12 16V8M16 16v-6" />
      <path d="m7 9 4-3 4 2 4-4" />
    </>
  ),
  smoothui: (
    <>
      <path d="M3 17c3 0 4-10 9-10s6 10 9 10" />
      <path d="M3 21h18" />
    </>
  ),
  avatarGen: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 10h.01M15.5 10h.01M8.5 15c1.9 1.4 5.1 1.4 7 0" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="5" width="14" height="14" rx="2" />
      <path d="m17 10 4-2.5v9L17 14" />
    </>
  ),
  chartKind: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="m7 15 4-5 3 3 5-6" />
    </>
  ),
  ascii: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9h2M11 9h1M15 9h2M7 12h1M10 12h3M16 12h1M7 15h3M12 15h1M15 15h2" />
    </>
  ),
  cojeev: (
    <>
      <path d="M12 3.2c1.5 0 2.3 1.4 3.4 1.9 1.2.5 2.8.1 3.8 1.1s.6 2.6 1.1 3.8c.5 1.1 1.9 1.9 1.9 3.4" />
      <path d="M12 3.2c-1.5 0-2.3 1.4-3.4 1.9-1.2.5-2.8.1-3.8 1.1s-.6 2.6-1.1 3.8C3.2 11.1 1.8 11.9 1.8 13.4" />
      <path d="M5 17.5h14M8 21h8" />
    </>
  ),
  onlytype: (
    <>
      <path d="M5 4.5h7M8.5 4.5V19M6 19h5" />
      <path d="M17.5 9.5c-1.9 0-3 1.8-3 4.4 0 2.6 1.1 4.6 3 4.6s3-2 3-4.6c0-2.6-1.1-4.4-3-4.4z" />
    </>
  ),
  shapeStudio: (
    <>
      <path d="M11 5.5c2.6-.6 4.6.6 5.4 2.6.8 2 2.6 2.9 2.1 5.4-.5 2.6-2.4 3.4-4.3 4.6-1.9 1.2-4.3 1.6-6.4.2-2.1-1.4-3.1-3.6-2.6-6.1.5-2.5 3.2-6.1 5.8-6.7z" />
      <path d="M16.4 8.1 20 4.5" />
      <circle cx="20.5" cy="4" r="1.2" />
    </>
  ),
  watermelon: (
    <>
      <path d="M3 9h18a9 9 0 0 1-18 0z" />
      <path d="M6 9a6 6 0 0 0 12 0M9 12.5h.01M12 14h.01M15 12.5h.01" />
    </>
  ),
  avatarIllus: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M9.2 9.6c.4-1.9 1.4-2.8 2.8-2.8 1.7 0 2.9 1.3 2.9 3.1 0 1.9-1.2 3.3-2.9 3.3-1.5 0-2.6-1.1-2.8-2.6" />
      <path d="M6.8 21c.7-3.3 2.6-5.2 5.2-5.2s4.5 1.9 5.2 5.2" />
    </>
  ),
  devl: (
    <>
      <path d="M12 3.5c3 3.6 5 6.4 5 9a5 5 0 0 1-10 0c0-2.6 2-5.4 5-9z" />
      <path d="M9.6 13.2a2.5 2.5 0 0 0 2.4 2.3" />
    </>
  ),
  beui: (
    <>
      <rect x="3.5" y="7" width="17" height="10" rx="5" />
      <circle cx="15.5" cy="12" r="2.6" />
      <path d="M5 4.5h4M5 19.5h7" />
    </>
  ),
  motionFx: (
    <>
      <circle cx="15" cy="12" r="5" />
      <path d="M3 9h4M2 12h5M3 15h4" />
    </>
  ),
  illuLibres: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m3.5 17.5 5-4.5 3.5 3 3-2.5 5.5 4.5" />
    </>
  ),
  knowns: (
    <>
      <circle cx="12" cy="5.5" r="2.5" />
      <circle cx="5.5" cy="18" r="2.5" />
      <circle cx="18.5" cy="18" r="2.5" />
      <path d="M10.8 7.7 6.7 15.8M13.2 7.7l4.1 8.1M8 18h8" />
    </>
  ),
  backdrop: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 8h.01M11 8h.01M15 8h.01M7 12h.01M11 12h.01M15 12h.01M17 12h.01M7 16h.01M11 16h.01M15 16h.01" />
    </>
  ),
  textAnim: (
    <>
      <path d="M4 7V5h12v2M10 5v14M8 19h4" />
      <path d="M18 10v9" />
    </>
  ),
  vipui: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M7 9l2.5 6L12 9M15 9v6" />
    </>
  ),
  chartVip: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-3M12 16V8M16 16v-6" />
    </>
  ),
  typography: (
    <>
      <path d="M3 19 8.5 5h1L15 19M5.2 14h7.6" />
      <path d="M21 19v-5.2a2.8 2.8 0 0 0-5.3-1.3M21 15.6c-1-.6-2.1-.8-3.2-.6-1.4.3-2.3 1.2-2.3 2.3 0 1.1 1 1.9 2.3 1.9 1.5 0 2.6-.9 3.2-2" />
    </>
  ),
  karaui: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <path d="M8.5 4.5v15M12 9h5.5M12 12.5h5.5M12 16h3" />
    </>
  ),
  calmui: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9.5h18M7 14c1.3-1 2.7-1 4 0s2.7 1 4 0" />
    </>
  ),
  avara: (
    <>
      <path d="M4 19 12 5l8 14" />
      <path d="M7.5 13.5h9" />
      <circle cx="12" cy="5" r="1.2" />
    </>
  ),
  // lucide « palette » (ISC).
  davinciui: (
    <>
      <path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    </>
  ),
  // lucide « origami » (ISC).
  fancy: (
    <>
      <path d="M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025" />
      <path d="m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009" />
      <path d="m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027" />
    </>
  ),
  // lucide « layout-template » (ISC).
  uiception: (
    <>
      <rect width="18" height="7" x="3" y="3" rx="1" />
      <rect width="9" height="7" x="3" y="14" rx="1" />
      <rect width="5" height="7" x="16" y="14" rx="1" />
    </>
  ),
  aicanvas: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="m8 15 3.5-6 2.5 4 1.5-2 2.5 4" />
    </>
  ),
  andromeda: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M3.6 15.2c-.9-1.9 2.9-5.1 8.4-7.1s10.2-2.2 10.6-.2" />
      <path d="M4 4h3M4 4v3M20 20h-3M20 20v-3" />
    </>
  ),
  // lucide « component » (ISC).
  bjork: (
    <>
      <path d="M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z" />
      <path d="M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z" />
      <path d="M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z" />
      <path d="M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z" />
    </>
  ),
  // lucide « panels-top-left » (ISC).
  taut: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 21V9" />
    </>
  ),
  // lucide « chart-network » (ISC).
  chartory: (
    <>
      <path d="m13.11 7.664 1.78 2.672" />
      <path d="m14.162 12.788-3.324 1.424" />
      <path d="m20 4-6.06 1.515" />
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <circle cx="12" cy="6" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="9" cy="15" r="2" />
    </>
  ),
  // lucide « egg » (ISC).
  gooseui: (
    <>
      <path d="M12 2C8 2 4 8 4 14a8 8 0 0 0 16 0c0-6-4-12-8-12" />
    </>
  ),
  // lucide « message-square-dashed » (ISC).
  assistantui: (
    <>
      <path d="M14 3h2" />
      <path d="M16 19h-2" />
      <path d="M2 12v-2" />
      <path d="M2 16v5.286a.71.71 0 0 0 1.212.502l1.149-1.149" />
      <path d="M20 19a2 2 0 0 0 2-2v-1" />
      <path d="M22 10v2" />
      <path d="M22 6V5a2 2 0 0 0-2-2" />
      <path d="M4 3a2 2 0 0 0-2 2v1" />
      <path d="M8 19h2" />
      <path d="M8 3h2" />
    </>
  ),
  // lucide « accessibility » (ISC).
  reactaria: (
    <>
      <path d="M13.76 17.5a5 5 0 0 0-6.88-6" />
      <path d="M18 19v-5.78a1 1 0 0 0-1.196-.98L13 13" />
      <path d="M4.24 14.5a5 5 0 0 0 6.88 6" />
      <path d="m5 8 2.527-2.527a1 1 0 0 1 1.091-.215l4.802 2a.5.5 0 0 1 .215.753L11.14 11.5" />
      <circle cx="16" cy="4" r="1" fill="currentColor" />
    </>
  ),
  // lucide « proportions » (ISC).
  reactframe: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M12 9v11" />
      <path d="M2 9h13a2 2 0 0 1 2 2v9" />
    </>
  ),
  // lucide « receipt-text » (ISC).
  pdfcn: (
    <>
      <path d="M13 16H8" />
      <path d="M14 8H8" />
      <path d="M16 12H8" />
      <path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" />
    </>
  ),
  // lucide « swatch-book » (ISC).
  themesdev: (
    <>
      <path d="M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z" />
      <path d="M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7" />
      <path d="M 7 17h.01" />
      <path d="m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8" />
    </>
  ),
  // lucide « stethoscope » (ISC).
  organui: (
    <>
      <path d="M11 2v2" />
      <path d="M5 2v2" />
      <path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1" />
      <path d="M8 15a6 6 0 0 0 12 0v-3" />
      <circle cx="20" cy="10" r="2" />
    </>
  ),
  // lucide « square-dashed » (ISC).
  mdxcn: (
    <>
      <path d="M5 3a2 2 0 0 0-2 2" />
      <path d="M19 3a2 2 0 0 1 2 2" />
      <path d="M21 19a2 2 0 0 1-2 2" />
      <path d="M5 21a2 2 0 0 1-2-2" />
      <path d="M9 3h1" />
      <path d="M9 21h1" />
      <path d="M14 3h1" />
      <path d="M14 21h1" />
      <path d="M3 9v1" />
      <path d="M21 9v1" />
      <path d="M3 14v1" />
      <path d="M21 14v1" />
    </>
  ),
  // lucide « pilcrow » (ISC).
  editorcn: (
    <>
      <path d="M13 4v16" />
      <path d="M17 4v16" />
      <path d="M19 4H9.5a4.5 4.5 0 0 0 0 9H13" />
    </>
  ),
  // lucide « clipboard-pen-line » (ISC).
  formbuilder: (
    <>
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5" />
      <path d="M16 4h2a2 2 0 0 1 1.73 1" />
      <path d="M8 18h1" />
      <path d="M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
    </>
  ),
  // lucide « rectangle-horizontal » (ISC).
  ogimagecn: <rect x="2" y="5" width="20" height="14" rx="2" />,
  // lucide « clapperboard » (ISC).
  snapcn: (
    <>
      <path d="m12.296 3.464 3.02 3.956" />
      <path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z" />
      <path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="m6.18 5.276 3.1 3.899" />
    </>
  ),
  // lucide « app-window-mac » (ISC).
  wideset: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M6 8h.01M10 8h.01M14 8h.01" />
    </>
  ),
  // lucide « smile-plus » (ISC).
  affectui: (
    <>
      <path d="M13.267 2.08a10 10 0 108.653 8.653" />
      <path d="M15 10V9" />
      <path d="M16 5h6" />
      <path d="M16.472 15a6 6 0 01-8.943 0" />
      <path d="M19 2v6" />
      <path d="M9 10V9" />
    </>
  ),
  // lucide « notebook-pen » (ISC).
  bevel: (
    <>
      <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4M2 6h4M2 10h4M2 14h4M2 18h4" />
      <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
    </>
  ),
  // lucide « drafting-compass » (ISC).
  caliperui: (
    <>
      <path d="m12.99 6.74 1.93 3.44M19.136 12a10 10 0 0 1-14.271 0M21 21l-2.16-3.84M3 21l8.02-14.26" />
      <circle cx="12" cy="5" r="2" />
    </>
  ),
  // lucide « flame » (ISC).
  chamaac: (
    <>
      <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
    </>
  ),
  // lucide « anvil » (ISC).
  crucible: (
    <>
      <path d="M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4" />
      <path d="M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z" />
      <path d="M9 12v5" />
      <path d="M15 12v5" />
      <path d="M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1" />
    </>
  ),
  // lucide « ghost » (ISC).
  devsloka: (
    <>
      <path d="M15 10v1" />
      <path d="M7.528 20.472a1.6 1.6 0 012.277 0l1.057 1.056a1.6 1.6 0 002.276 0l1.057-1.056a1.6 1.6 0 012.277 0l1.114 1.114a1.4 1.4 0 002.414-1V10a8 8 0 00-16 0v10.586a1.4 1.4 0 002.414 1z" />
      <path d="M9 10v1" />
    </>
  ),
  // lucide « flower » (ISC).
  eldoraui: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5" />
      <path d="M12 7.5V9" />
      <path d="M7.5 12H9" />
      <path d="M16.5 12H15" />
      <path d="M12 16.5V15" />
      <path d="m8 8 1.88 1.88" />
      <path d="M14.12 9.88 16 8" />
      <path d="m8 16 1.88-1.88" />
      <path d="M14.12 14.12 16 16" />
    </>
  ),
  // lucide « flask-conical » (ISC).
  elements: (
    <>
      <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
      <path d="M6.453 15h11.094" />
      <path d="M8.5 2h7" />
    </>
  ),
  // lucide « wind » (ISC).
  furin: (
    <>
      <path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
      <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
      <path d="M9.8 4.4A2 2 0 1 1 11 8H2" />
    </>
  ),
  // lucide « gallery-vertical-end » (ISC).
  geturui: (
    <>
      <path d="M7 2h10" />
      <path d="M5 6h14" />
      <rect width="18" height="12" x="3" y="10" rx="2" />
    </>
  ),
  // lucide « mailbox » (ISC).
  ghostui: (
    <>
      <path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z" />
      <polyline points="15,9 18,9 18,11" />
      <path d="M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2" />
      <line x1="6" x2="7" y1="10" y2="10" />
    </>
  ),
  // lucide « contrast » (ISC).
  kavynui: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 18a6 6 0 0 0 0-12v12z" />
    </>
  ),
  // lucide « pencil-ruler » (ISC).
  klar: (
    <>
      <path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" />
      <path d="m8 6 2-2" />
      <path d="m18 16 2-2" />
      <path d="m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" />
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </>
  ),
  // lucide « book-open-text » (ISC).
  mangacn: (
    <>
      <path d="M12 5v16" />
      <path d="M16 13h2" />
      <path d="M16 9h2" />
      <path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />
      <path d="M6 13h2" />
      <path d="M6 9h2" />
    </>
  ),
  // lucide « hammer » (ISC).
  neobrutal: (
    <>
      <path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9" />
      <path d="m18 15 4-4" />
      <path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5" />
    </>
  ),
  // lucide « server-cog » (ISC).
  neonui: (
    <>
      <path d="m10.852 14.772-.383.923M13.148 14.772a3 3 0 1 0-2.296-5.544l-.383-.923m2.679.923.383-.923M13.53 15.696l-.382-.924a3 3 0 1 1-2.296-5.544m3.92 1.624.923-.383m-.923 2.679.923.383" />
      <path d="M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5M6 18h.01M6 6h.01m3.218 4.852-.923-.383m.923 2.679-.923.383" />
    </>
  ),
  // lucide « squircle » (ISC).
  neumorphism: <path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9" />,
  // lucide « sailboat » (ISC).
  odysseyui: (
    <>
      <path d="M10 2v15" />
      <path d="M7 22a4 4 0 0 1-4-4 1 1 0 0 1 1-1h16a1 1 0 0 1 1 1 4 4 0 0 1-4 4z" />
      <path d="M9.159 2.46a1 1 0 0 1 1.521-.193l9.977 8.98A1 1 0 0 1 20 13H4a1 1 0 0 1-.824-1.567z" />
    </>
  ),
  // lucide « aperture » (ISC).
  optics: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m14.31 8 5.74 9.94M9.69 8h11.48M7.38 12l5.74-9.94M9.69 16 3.95 6.06M14.31 16H2.83m13.79-4-5.74 9.94" />
    </>
  ),
  // lucide « panel-top-dashed » (ISC).
  panelui: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M14 9h1" />
      <path d="M19 9h2" />
      <path d="M3 9h2" />
      <path d="M9 9h1" />
    </>
  ),
  // lucide « pilcrow-left » (ISC).
  persianlabs: (
    <>
      <path d="M14 3v11" />
      <path d="M14 9h-3a3 3 0 0 1 0-6h9" />
      <path d="M18 3v11" />
      <path d="M22 18H2l4-4" />
      <path d="m6 22-4-4" />
    </>
  ),
  // lucide « pen » (ISC).
  quill: (
    <>
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    </>
  ),
  // lucide « loader-pinwheel » (ISC).
  soonish: (
    <>
      <path d="M17 3.34A5 5 0 1112 12a5 5 0 10-5 8.66" />
      <path d="M22 12a5 5 0 01-10 0 5 5 0 00-10 0" />
      <path d="M7 3.34A5 5 0 1112 12a5 5 0 105 8.66" />
      <circle cx="12" cy="12" r="10" />
    </>
  ),
  // lucide « move-3d » (ISC).
  tweenly: <path d="M5 3v16h16M5 19l6-6M2 6l3-3 3 3m10 10 3 3-3 3" />,
  // lucide « origami » (ISC).
  uai: (
    <>
      <path d="M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025" />
      <path d="m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009" />
      <path d="m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027" />
    </>
  ),
  // lucide « brick-wall » (ISC).
  uibrik: (
    <>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M12 9v6M16 15v6M16 3v6M3 15h18M3 9h18M8 15v6M8 3v6" />
    </>
  ),
  // lucide « bomb » (ISC).
  evilbuttons: (
    <>
      <circle cx="11" cy="13" r="9" />
      <path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95" />
      <path d="m22 2-1.5 1.5" />
    </>
  ),
  // lucide « gift » (ISC).
  "fancyui-rama": (
    <>
      <path d="M12 7v14" />
      <path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" />
      <path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5" />
      <rect x="3" y="7" width="18" height="4" rx="1" />
    </>
  ),
  // lucide « shell » (ISC).
  fibo: <path d="M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44" />,
  // lucide « list-filter » (ISC).
  filtersui: <path d="M2 5h20M6 12h12M9 19h6" />,
  // lucide « blend » (ISC).
  fluidfunctionalism: (
    <>
      <circle cx="15" cy="9" r="7" />
      <circle cx="9" cy="15" r="7" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className, ...props }: { name: IconName } & ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4 shrink-0", className)}
      {...props}
    >
      {PATHS[name]}
    </svg>
  );
}

export function isIconName(value: unknown): value is IconName {
  return typeof value === "string" && Object.hasOwn(PATHS, value);
}
