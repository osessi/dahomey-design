/**
 * DBConnectionCard, from Lagune Ops (https://ui.neon.com).
 * Copyright 2026 Databricks, Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type {
  ConnectionEntry,
  DBConnectionCardProps,
} from "./db-connection-card";

const HOST = "db-main-a1b2c3d4.eu-west.lagune.example";
const POOLED_HOST = "db-main-a1b2c3d4-pooler.eu-west.lagune.example";
const PASSWORD = "npg_aB3xY7zQ9wErTyUi";

const buildUri = (
  role: string,
  database: string,
  pooled: boolean
): ConnectionEntry => ({
  database,
  pooled,
  role,
  uri: `postgresql://${role}:${PASSWORD}@${pooled ? POOLED_HOST : HOST}/${database}?sslmode=require`,
});

const roles = ["app_owner", "app_user"];
const databases = ["appdb", "analytics"];

/** Every role/database/pooled combination, as a server would prefetch them. */
const allConnections: ConnectionEntry[] = roles.flatMap((role) =>
  databases.flatMap((database) => [
    buildUri(role, database, false),
    buildUri(role, database, true),
  ])
);

export const connectionDefault: DBConnectionCardProps = {
  connections: allConnections,
};

/** A single role and database: the selectors collapse to static text. */
export const connectionSingle: DBConnectionCardProps = {
  connections: [
    buildUri("app_owner", "appdb", false),
    buildUri("app_owner", "appdb", true),
  ],
};
