import { searchAPI } from "@/lib/site/search-api";

/**
 * The same search index, exported once at build time for hosts without a server:
 * the dialog then searches it in the browser (NEXT_PUBLIC_SEARCH_INDEX).
 */
export const dynamic = "force-static";

export const GET = searchAPI.staticGET;
