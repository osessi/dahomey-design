import { navigation } from "./base-navigation";

/** Locale-aware Link (prefetched on intent, see ./link), usePathname (without the /<code> prefix), useRouter and helpers. */
export const { redirect, usePathname, useRouter, getPathname } = navigation;
export { Link } from "./link";
