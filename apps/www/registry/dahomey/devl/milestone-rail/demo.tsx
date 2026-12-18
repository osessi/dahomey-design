/**
 * Milestone Rail, from devl (https://devl.dev).
 * Copyright (c) 2026 Sean Brydon. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MilestoneRail } from "./milestone-rail";

export default function MilestoneRailDemo() {
  return (
    <MilestoneRail
      autoPlay
      steps={[
        { id: "account", title: "Create your account", description: "Email verified" },
        { id: "repo", title: "Connect a repository", description: "GitHub or GitLab" },
        { id: "env", title: "Add environment variables", description: "Import from a .env file" },
        { id: "deploy", title: "Ship your first deploy", description: "About 40 seconds" },
        { id: "domain", title: "Point your domain", description: "We'll handle TLS" },
      ]}
      title="Launch checklist"
    />
  );
}
