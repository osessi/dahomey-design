import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** next-intl's locale-aware navigation, as is. Import from @/i18n/navigation. */
export const navigation = createNavigation(routing);
