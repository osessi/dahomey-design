"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** The live demo of each signature component, loaded only where it is shown. */
export const SIGN_DEMOS: Record<string, ComponentType> = {
  "signature-pad": dynamic(() => import("@/registry/dahomey/sign-demos/signature-pad-demo"), { ssr: false }),
  "signing-flow": dynamic(() => import("@/registry/dahomey/sign-demos/signing-flow-demo"), { ssr: false }),
  "pdf-viewer": dynamic(() => import("@/registry/dahomey/sign-demos/pdf-viewer-demo"), { ssr: false }),
  "pdf-field-editor": dynamic(() => import("@/registry/dahomey/sign-demos/pdf-field-editor-demo"), { ssr: false }),
  "recipients-editor": dynamic(() => import("@/registry/dahomey/sign-demos/recipients-editor-demo"), { ssr: false }),
  "envelope-status": dynamic(() => import("@/registry/dahomey/sign-demos/envelope-status-demo"), { ssr: false }),
  "pdf-stamp": dynamic(() => import("@/registry/dahomey/sign-demos/pdf-stamp-demo"), { ssr: false }),
  "attendance-sheet": dynamic(() => import("@/registry/dahomey/sign-demos/attendance-sheet-demo"), { ssr: false }),
  "qr-card": dynamic(() => import("@/registry/dahomey/sign-demos/qr-card-demo"), { ssr: false }),
  "document-verify": dynamic(() => import("@/registry/dahomey/sign-demos/document-verify-demo"), { ssr: false }),
};
