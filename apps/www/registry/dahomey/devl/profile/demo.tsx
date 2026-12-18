/**
 * Profile, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Profile } from "./profile";

export default function ProfileDemo() {
  return <Profile initiallyFollowing={false} mutuals={["Mira Castell", "Otto Brennan", "Priya Nair", "Jonah Ifeanyi"]} />;
}
