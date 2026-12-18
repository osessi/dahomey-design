"use client";

import * as React from "react";
import { type Contact, makeContacts } from "./sample-crm";

const noopSubscribe = () => () => {};

/**
 * Demo contacts, generated once mounted (their dates are relative to today, so the server
 * HTML shows the loading state), then editable.
 */
export function useContacts(count: number) {
  const mounted = React.useSyncExternalStore(noopSubscribe, () => true, () => false);
  const generated = React.useMemo(() => (mounted ? makeContacts(count, new Date()) : null), [mounted, count]);
  const [edited, setEdited] = React.useState<Contact[] | null>(null);
  const update = React.useCallback((change: (list: Contact[]) => Contact[]) => setEdited((prev) => (prev ?? generated ? change(prev ?? generated!) : prev)), [generated]);
  return [edited ?? generated, update] as const;
}
