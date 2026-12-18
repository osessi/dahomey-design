"use client";

/**
 * Run Action Button (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RunActionButton } from "@/registry/dahomey/watermelon/run-action-button";
import { Inbox as FaInbox } from "lucide-react";
import { ChartScatter as RiBubbleChartFill } from "lucide-react";
import { FileText as BsFileTextFill, Send as BsSendFill, Tag as BsTagFill } from "lucide-react";
import { Clock as TbClockHour12Filled } from "lucide-react";

const items = [
  { id: 1, label: 'Importing Survey Data', icon: FaInbox },
  { id: 2, label: 'Refining Responses', icon: RiBubbleChartFill },
  { id: 3, label: 'Labelling Responses', icon: BsTagFill },
  { id: 4, label: 'Analyzing Sentiment', icon: TbClockHour12Filled },
  { id: 5, label: 'Creating Reports', icon: BsFileTextFill },
  { id: 6, label: 'Sharing Survey Report', icon: BsSendFill },
];

export default function RunActionButtonDemo() {
  return <RunActionButton steps={items} />;
}
