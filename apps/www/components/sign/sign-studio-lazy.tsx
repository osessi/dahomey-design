"use client";

import dynamic from "next/dynamic";

/** The studio loads on the client only: pdf.js, canvases and file reading have no server side. */
export const SignStudioLazy = dynamic(() => import("./sign-studio").then((m) => m.SignStudio), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-xl bg-surface-1 motion-reduce:animate-none" aria-hidden="true" />,
});
