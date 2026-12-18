"use client";

/**
 * Contacts Quick List demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContactsQuickList } from "@/registry/dahomey/reactframe/contacts-quick-list/contacts-quick-list";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ContactsQuickList />
    </div>
  );
}
