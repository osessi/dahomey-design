"use client";

/**
 * Checkbox Group, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";

import { choiceStyled } from "./base-styled";
import { SharedBackground } from "./shared-background";
import "./checkbox-group.css";

export const CheckboxGroup = Object.assign(
  /* @__PURE__ */ choiceStyled(BaseCheckboxGroup, "ui-stack ui-check-group", "default"),
  { Rows: SharedBackground },
);
