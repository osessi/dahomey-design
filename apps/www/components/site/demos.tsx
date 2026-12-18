"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** The demo of each registry item, loaded only on its own page. */
export const DEMOS: Record<string, ComponentType> = {
  "accordion": dynamic(() => import("@/registry/dahomey/examples/accordion-demo")),
  "avatar": dynamic(() => import("@/registry/dahomey/examples/avatar-demo")),
  "avatar-du": dynamic(() => import("@/registry/dahomey/examples/avatar-du-demo")),
  "badge": dynamic(() => import("@/registry/dahomey/examples/badge-demo")),
  "button": dynamic(() => import("@/registry/dahomey/examples/button-demo")),
  "card": dynamic(() => import("@/registry/dahomey/examples/card-demo")),
  "checkbox": dynamic(() => import("@/registry/dahomey/examples/checkbox-demo")),
  "dialog": dynamic(() => import("@/registry/dahomey/examples/dialog-demo")),
  "fa-loader": dynamic(() => import("@/registry/dahomey/examples/fa-loader-demo")),
  "fa-sign": dynamic(() => import("@/registry/dahomey/examples/fa-sign-demo")),
  "icon": dynamic(() => import("@/registry/dahomey/examples/icon-demo")),
  "flag": dynamic(() => import("@/registry/dahomey/examples/flag-demo")),
  "input": dynamic(() => import("@/registry/dahomey/examples/input-demo")),
  "kbd": dynamic(() => import("@/registry/dahomey/examples/kbd-demo")),
  "label": dynamic(() => import("@/registry/dahomey/examples/label-demo")),
  "orb": dynamic(() => import("@/registry/dahomey/examples/orb-demo")),
  "orb-sleeping": dynamic(() => import("@/registry/dahomey/examples/orb-sleeping-demo")),
  "orb-listening": dynamic(() => import("@/registry/dahomey/examples/orb-listening-demo")),
  "orb-thinking": dynamic(() => import("@/registry/dahomey/examples/orb-thinking-demo")),
  "orb-consulting": dynamic(() => import("@/registry/dahomey/examples/orb-consulting-demo")),
  "orb-acting": dynamic(() => import("@/registry/dahomey/examples/orb-acting-demo")),
  "orb-confirming": dynamic(() => import("@/registry/dahomey/examples/orb-confirming-demo")),
  "orb-speaking": dynamic(() => import("@/registry/dahomey/examples/orb-speaking-demo")),
  "radio-group": dynamic(() => import("@/registry/dahomey/examples/radio-group-demo")),
  "select": dynamic(() => import("@/registry/dahomey/examples/select-demo")),
  "silver": dynamic(() => import("@/registry/dahomey/examples/silver-demo")),
  "switch": dynamic(() => import("@/registry/dahomey/examples/switch-demo")),
  "table": dynamic(() => import("@/registry/dahomey/examples/table-demo")),
  "tabs": dynamic(() => import("@/registry/dahomey/examples/tabs-demo")),
  "textarea": dynamic(() => import("@/registry/dahomey/examples/textarea-demo")),
  "toast": dynamic(() => import("@/registry/dahomey/examples/toast-demo")),
  "tooltip": dynamic(() => import("@/registry/dahomey/examples/tooltip-demo")),
  "bot-avatar": dynamic(() => import("@/registry/dahomey/examples/bot-avatar-demo")),
  "bot-3d": dynamic(() => import("@/registry/dahomey/examples/bot-3d-demo")),
};
