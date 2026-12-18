"use client";

/**
 * Auth card demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AuthCard } from "@/registry/dahomey/hairline/auth-card";
import "./_sounds";

import { stub } from "../stub";

const hasPassword = stub();
const signIn = stub();
const verify = stub();
const router = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<AuthCard
  onEmail={async (email) => (await hasPassword(email) ? "password" : "code")}
  onPassword={(email, password) => signIn(email, password)}
  onCode={(email, code) => verify(email, code)}
  onSuccess={() => router.push("/app")}
/>
    </div>
  );
}
