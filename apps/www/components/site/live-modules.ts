/*
 * Modules that live-edited demo code may import. Each one loads on demand, so
 * the page only downloads what the code in the editor actually uses.
 */
type Loader = () => Promise<unknown>;

// Demo code is shown with a project's import paths (see consumer-paths.ts).
const UI = "@/components/dahomey/";

export const LIVE_MODULES: Record<string, Loader> = {
  react: () => import("react"),
  "react/jsx-runtime": () => import("react/jsx-runtime"),
  "@/lib/utils": () => import("@/lib/utils"),
  "@/lib/fa": () => import("@/lib/fa"),
  "@/lib/icon-engine": () => import("@/lib/icon-engine"),
  [`${UI}accordion`]: () => import("@/registry/dahomey/ui/accordion"),
  [`${UI}avatar`]: () => import("@/registry/dahomey/ui/avatar"),
  [`${UI}avatar-du`]: () => import("@/registry/dahomey/ui/avatar-du"),
  [`${UI}badge`]: () => import("@/registry/dahomey/ui/badge"),
  [`${UI}button`]: () => import("@/registry/dahomey/ui/button"),
  [`${UI}card`]: () => import("@/registry/dahomey/ui/card"),
  [`${UI}checkbox`]: () => import("@/registry/dahomey/ui/checkbox"),
  [`${UI}dialog`]: () => import("@/registry/dahomey/ui/dialog"),
  [`${UI}fa-loader`]: () => import("@/registry/dahomey/ui/fa-loader"),
  [`${UI}fa-sign`]: () => import("@/registry/dahomey/ui/fa-sign"),
  [`${UI}icon`]: () => import("@/registry/dahomey/ui/icon"),
  [`${UI}flag`]: () => import("@/registry/dahomey/ui/flag"),
  [`${UI}input`]: () => import("@/registry/dahomey/ui/input"),
  [`${UI}kbd`]: () => import("@/registry/dahomey/ui/kbd"),
  [`${UI}label`]: () => import("@/registry/dahomey/ui/label"),
  [`${UI}orb/orb`]: () => import("@/registry/dahomey/ui/orb/orb"),
  [`${UI}orb/look`]: () => import("@/registry/dahomey/ui/orb/look"),
  [`${UI}orb/orb-sleeping`]: () => import("@/registry/dahomey/ui/orb/orb-sleeping"),
  [`${UI}orb/orb-listening`]: () => import("@/registry/dahomey/ui/orb/orb-listening"),
  [`${UI}orb/orb-thinking`]: () => import("@/registry/dahomey/ui/orb/orb-thinking"),
  [`${UI}orb/orb-consulting`]: () => import("@/registry/dahomey/ui/orb/orb-consulting"),
  [`${UI}orb/orb-acting`]: () => import("@/registry/dahomey/ui/orb/orb-acting"),
  [`${UI}orb/orb-confirming`]: () => import("@/registry/dahomey/ui/orb/orb-confirming"),
  [`${UI}orb/orb-speaking`]: () => import("@/registry/dahomey/ui/orb/orb-speaking"),
  [`${UI}radio-group`]: () => import("@/registry/dahomey/ui/radio-group"),
  [`${UI}select`]: () => import("@/registry/dahomey/ui/select"),
  [`${UI}switch`]: () => import("@/registry/dahomey/ui/switch"),
  [`${UI}table`]: () => import("@/registry/dahomey/ui/table"),
  [`${UI}tabs`]: () => import("@/registry/dahomey/ui/tabs"),
  [`${UI}textarea`]: () => import("@/registry/dahomey/ui/textarea"),
  [`${UI}toast`]: () => import("@/registry/dahomey/ui/toast"),
  [`${UI}tooltip`]: () => import("@/registry/dahomey/ui/tooltip"),
  [`${UI}bot-avatar`]: () => import("@/registry/dahomey/ui/bot-avatar"),
  [`${UI}bot-model`]: () => import("@/registry/dahomey/ui/bot-model"),
  [`${UI}bot-3d/bot-3d`]: () => import("@/registry/dahomey/ui/bot-3d/bot-3d"),
};
