"use client";

/**
 * Toolbar, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  Toolbar as AriaToolbar,
  composeRenderProps,
  SeparatorContext,
  ToggleButtonGroupContext,
  type ToolbarProps,
} from "react-aria-components";
import { cn } from "./utils";
import { withItemHighlight } from "./item-highlight";
import { GroupFrameContext, type Size, SizeProvider, useSize } from "./size";

const toolbarFrameStyles = {
  xs: "gap-0.5 rounded-md p-0.5",
  sm: "",
  md: "",
  lg: "rounded-xl",
  xl: "rounded-2xl",
} satisfies Record<Size, string>;

export function Toolbar({
  className,
  render,
  size: sizeProp,
  ...props
}: ToolbarProps & { size?: Size }) {
  const orientation = props.orientation ?? "horizontal";
  const size = useSize(sizeProp);
  return (
    <SizeProvider size={size}>
      <GroupFrameContext value={false}>
        <ToggleButtonGroupContext.Provider value={{ orientation }}>
          <SeparatorContext.Provider
            value={{
              orientation:
                orientation === "horizontal" ? "vertical" : "horizontal",
            }}
          >
            <AriaToolbar
              {...props}
              data-slot="toolbar"
              data-size={size}
              render={withItemHighlight(render, {
                placement: "under",
                items: "[data-slot=button], [data-slot=toggle-button]",
              })}
              className={composeRenderProps(className, (className) =>
                cn(
                  "flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1 orientation-vertical:flex-col orientation-vertical:items-stretch orientation-vertical:[--touch-target:calc(100%+0.25rem)] **:data-[slot=toggle-button-group]:border-0 **:data-[slot=toggle-button-group]:bg-transparent **:data-[slot=toggle-button-group]:inset-ring-0 **:data-[slot=toggle-button-group]:p-0",
                  "[&_[data-variant=segmented][data-pressed]:not([data-selected])]:bg-muted",
                  size && toolbarFrameStyles[size],
                  className,
                ),
              )}
            />
          </SeparatorContext.Provider>
        </ToggleButtonGroupContext.Provider>
      </GroupFrameContext>
    </SizeProvider>
  );
}
