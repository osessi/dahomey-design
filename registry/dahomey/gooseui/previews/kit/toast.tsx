"use client";

/**
 * GooseUI, previews/kit/toast.tsx, from GooseUI (https://gooseui.pro).
 * Copyright (c) 2024 GooseUI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Toaster, toast } from "../../ui/toast";

let mounted = false;
function mount() {
  if (mounted || typeof document === "undefined") return;
  mounted = true;
  const host = document.createElement("div");
  document.body.appendChild(host);
  createRoot(host).render(createElement(Toaster, { position: "bottom-right" }));
}

const show =
  <A extends unknown[], R>(fn: (...args: A) => R) =>
  (...args: A): R => {
    mount();
    return fn(...args);
  };

export const customToast = {
  success: show(toast.success),
  error: show(toast.error),
  warning: show(toast.warning),
  info: show(toast.info),
};
