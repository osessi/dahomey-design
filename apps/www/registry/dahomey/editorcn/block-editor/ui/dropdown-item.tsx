/**
 * Éditeur par blocs (base), from editorcn (https://www.rtecn.space).
 * Copyright (c) 2026 Abdullah Mukadam. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./utils";

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  danger?: boolean;
}

const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, active = false, danger = false, ...props }, ref) => {
    const cls = cn(
      "block-editor-bubble-dropdown-item relative z-1 flex w-full gap-2 rounded-sm border-none bg-transparent px-2 py-1.5 text-left text-[0.8125rem] text-muted-foreground [transition:background-color_100ms_ease-out,color_100ms_ease-out,transform_100ms_ease-out] hover:text-foreground focus-visible:text-foreground active:[transform:scale(0.98)] cursor-pointer items-center",
      active &&
        "block-editor-bubble-dropdown-item--active bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))] [&_.block-editor-bubble-dropdown-icon]:text-[color-mix(in_srgb,var(--primary)_70%,var(--foreground))]",
      danger &&
        "block-editor-bubble-dropdown-item--danger text-[color:var(--destructive,var(--destructive))] hover:bg-[color-mix(in_srgb,var(--destructive,var(--destructive))_10%,transparent)] hover:text-[color:var(--destructive,var(--destructive))] focus-visible:hover:text-[color:var(--destructive,var(--destructive))]",
      className
    );

    return (
      <button
        ref={ref}
        type="button"
        data-dropdown-item
        className={cls}
        {...props}
      />
    );
  }
);
DropdownItem.displayName = "DropdownItem";

export { DropdownItem };
