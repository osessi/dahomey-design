/**
 * Admin Users, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AdminUsers } from "./admin-users";

export default function AdminUsersDemo() {
  return <AdminUsers currentUserId="u1" orgName="Larkfield Studio" seats={15} />;
}
