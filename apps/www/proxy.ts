import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Language routing: /en/docs is served by app/[locale]/docs with locale "en"; /docs is French. */
export default createMiddleware(routing);

export const config = {
  // Everything but API routes, the registry (/r), Next internals and files (anything with a dot).
  matcher: ["/((?!api|r/|_next|_vercel|.*\\..*).*)"],
};
