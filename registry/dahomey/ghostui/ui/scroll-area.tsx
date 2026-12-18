"use client";

/**
 * ScrollArea, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { ComponentPropsWithRef } from "react";

import { styled } from "./base-styled";
import "./scroll-area.css";

const ScrollAreaRoot = /* @__PURE__ */ styled(BaseScrollArea.Root, "ui-scroll");

function Root({ scrollbar, ...props }: ComponentPropsWithRef<typeof ScrollAreaRoot> & {
  scrollbar?: "thumb" | "hidden";
}) {
  return <ScrollAreaRoot {...props} data-scrollbar={scrollbar} />;
}

export const ScrollArea = {
  ...BaseScrollArea,
  Root,
  Viewport: /* @__PURE__ */ styled(BaseScrollArea.Viewport, "ui-scroll-viewport"),
  Scrollbar: /* @__PURE__ */ styled(BaseScrollArea.Scrollbar, "ui-scrollbar"),
  Thumb: /* @__PURE__ */ styled(BaseScrollArea.Thumb, "ui-scroll-thumb"),
  Corner: /* @__PURE__ */ styled(BaseScrollArea.Corner, "ui-scroll-corner"),
};
