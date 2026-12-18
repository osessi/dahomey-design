"use client";

import { AgentMonitor } from "@/components/ui/knowns/agent-monitor/agent-monitor";

const now = Date.now();

export default function Demo() {
  return (
    <div className="w-[460px]">
      <AgentMonitor
        agent={{ name: "Agent de mise en production", role: "Boutique · v3.2" }}
        state="waiting"
        cost={0.057}
        since={now - 48_000}
        steps={[
          { id: "1", label: "14 tickets rassemblés", tool: "Tickets", state: "done", took: 1700 },
          { id: "2", label: "38 commits comparés", tool: "Terminal", state: "done", took: 2300 },
          { id: "3", label: "Notes de version rédigées", tool: "Documents", state: "done", took: 3100 },
          { id: "4", label: "Publier la version", tool: "Terminal", state: "queued" },
        ]}
        ask={{ title: "Prête à publier", command: "git tag v3.2.0 && git push --tags", tool: "Terminal", since: now - 9000 }}
        onAllow={() => {}}
        onDecline={() => {}}
        onPause={() => {}}
        onLog={() => {}}
      />
    </div>
  );
}
