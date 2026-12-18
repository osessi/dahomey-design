/**
 * Disabled Tab, from Calm UI (https://calmui.dev).
 * Copyright 2025 Calm UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dahomey/tabs";

const tabs = [
  {
    value: "overview",
    label: "Overview",
    content: "A summary of your account activity this month.",
  },
  {
    value: "analytics",
    label: "Analytics",
    content: "Traffic, conversions and engagement over time.",
  },
  {
    value: "reports",
    label: "Reports",
    content: "Download and schedule reports for your team.",
  },
];

export default function TabsDisabledDemo() {
  return (
    <Tabs className="w-full max-w-sm" defaultValue="overview">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger disabled={tab.value === "reports"} key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent
          className="text-muted-foreground text-sm"
          key={tab.value}
          value={tab.value}
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
