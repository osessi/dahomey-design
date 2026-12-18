"use client";

/**
 * Separator, from Ghost UI (https://ghost-ui.com).
 * Copyright (c) 2026 Ghost UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Separator as BaseSeparator } from "@base-ui/react/separator";

import { styled } from "./base-styled";
import "./separator.css";

export const Separator = /* @__PURE__ */ styled(BaseSeparator, "ui-separator");
