/**
 * Cron Builder, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CronBuilder } from "./cron-builder";

export default function CronBuilderDemo() {
  return <CronBuilder defaultValue="30 9 * * 1-5" />;
}
