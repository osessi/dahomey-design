import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Development pages (/dev/*): open with `next dev`, and with `next start` only
 * when DAHOMEY_DEV_ROUTES=1 (the end-to-end tests set it). A production
 * deployment answers 404. Rendered per request so the flag is read at run time.
 */
export default async function DevLayout({ children }: LayoutProps<"/[locale]/dev">) {
  await connection();
  if (process.env.NODE_ENV === "production" && process.env.DAHOMEY_DEV_ROUTES !== "1") notFound();
  return children;
}
