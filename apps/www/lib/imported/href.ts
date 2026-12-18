/** The page of an imported collection, or of one of its items. */
export const importedHref = (route: string, slug?: string) => `/collections/${route}${slug ? `/${slug}` : ""}`;
