// Hand fixes to Glint UI demos and files, kept across re-imports (see import.mjs).
// Photos of people from pravatar.cc and picsum.photos (not free to redistribute) become
// Dahomey's demo media: its 3D bots for faces, CC0 photographs for pictures.
const bot = (n) => `/demo-media/avatars/bot-${n}.webp`;

export default {
  demos: {
    // Top-layer overlays (native popovers) opened by default float over the whole catalogue,
    // fixed in the window and unscaled: in a card they open on click or hover instead.
    popover: [["// Opens by default so the preview shows it; it is anchored to the trigger in the top layer.", "// Opens on click: in the top layer, an open popover would float over the catalogue."], ["<Popover defaultOpen>", "<Popover>"]],
    "dropdown-menu": [["// Opens by default so the preview shows it; the menu lives in the top layer, anchored to the trigger.", "// Opens on click: the menu lives in the top layer, anchored to the trigger."], ["<DropdownMenu defaultOpen>", "<DropdownMenu>"]],
    "hover-card": [["// Opens by default so the preview shows it; hover or focus the link to replay.", "// Hover or focus the link: the card opens in the top layer."], ["<HoverCard defaultOpen ", "<HoverCard "]],
    select: [['className="max-w-none" {...p} defaultOpen />', 'className="max-w-none" {...p} />']],
    tooltip: [["{...p} defaultOpen>", "{...p}>"]],
    avatar: [["const face = (id: number) => `https://i.pravatar.cc/160?img=${id}`;", `const BOTS: Record<number, string> = { 47: "${bot("orb")}", 12: "${bot("capsule")}", 45: "${bot("cube")}" };\nconst face = (id: number) => BOTS[id];`]],
    "avatar-group": [
      ['"https://i.pravatar.cc/160?img=47"', `"${bot("orb")}"`],
      ['"https://i.pravatar.cc/160?img=12"', `"${bot("capsule")}"`],
      ['"https://i.pravatar.cc/160?img=45"', `"${bot("cube")}"`],
      ['"https://i.pravatar.cc/160?img=32"', `"${bot("android")}"`],
      ['"https://i.pravatar.cc/160?img=59"', `"${bot("blob")}"`],
      ['"https://i.pravatar.cc/160?img=25"', `"${bot("drone")}"`],
    ],
    "print-dots": [['"https://picsum.photos/seed/glint-2/1400/900"', '"/demo-media/photos/kente-tafi.webp"']],
  },
};
