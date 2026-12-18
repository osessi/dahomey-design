/**
 * Button Link, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { ComponentProps, ElementType } from "react";
import {
  type ButtonVariant,
  buttonLabel,
  buttonLinkStyles,
} from "./button-styles";
import type { Size } from "./size";

type ButtonLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  as?: ElementType;
  variant?: ButtonVariant;
  size?: Size;
  iconOnly?: boolean;
};

export function ButtonLink({
  children,
  className,
  as: Element = "a",
  variant = "default",
  size = "md",
  iconOnly = false,
  ...props
}: ButtonLinkProps) {
  return (
    <Element
      {...props}
      data-slot="button-link"
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      className={buttonLinkStyles({ variant, size, iconOnly, className })}
    >
      {buttonLabel(children)}
    </Element>
  );
}
