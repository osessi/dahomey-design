"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** The live demo of each map component, loaded only where it is shown. */
export const MAP_DEMOS: Record<string, ComponentType> = {
  map: dynamic(() => import("@/registry/dahomey/maps-demos/map-demo"), { ssr: false }),
  "map-tooltip": dynamic(() => import("@/registry/dahomey/maps-demos/map-tooltip-demo"), { ssr: false }),
  choropleth: dynamic(() => import("@/registry/dahomey/maps-demos/choropleth-demo"), { ssr: false }),
  "map-markers": dynamic(() => import("@/registry/dahomey/maps-demos/map-markers-demo"), { ssr: false }),
  "region-select": dynamic(() => import("@/registry/dahomey/maps-demos/region-select-demo"), { ssr: false }),
  "bubble-map": dynamic(() => import("@/registry/dahomey/maps-demos/bubble-map-demo"), { ssr: false }),
  globe: dynamic(() => import("@/registry/dahomey/maps-demos/globe-demo"), { ssr: false }),
  "flow-map": dynamic(() => import("@/registry/dahomey/maps-demos/flow-map-demo"), { ssr: false }),
};
