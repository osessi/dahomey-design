"use client";

/**
 * Table Of Contents, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TableOfContentsBlock } from "../blocks/TableOfContentsBlock";
import { toBlockColor } from "../lib/accent";
import React from "react";

export default function TableOfContentsDemo({
	color: pickedColor = "primary",
	showProgress = true,
	showSearch = true,
}: {
	color?: string;
	showProgress?: boolean;
	showSearch?: boolean;
}) {
	const color = toBlockColor(pickedColor);
	return (
		<div className="w-full p-4 sm:p-6 bg-background text-foreground max-h-[650px] overflow-y-auto rounded-xl /40">
			<div className="w-full max-w-6xl mx-auto">
				<TableOfContentsBlock
					color={color}
					showProgress={showProgress}
					showSearch={showSearch}
				/>
			</div>
		</div>
	);
}
