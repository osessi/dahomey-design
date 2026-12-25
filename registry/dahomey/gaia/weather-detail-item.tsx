"use client";

/**
 * Carte météo à prévisions, from Gaia UI (https://ui.heygaia.io).
 * Copyright (c) 2026 The Experience Company. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from "react";
import type { ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";

export interface WeatherDetailItemProps {
	icon: ReactNode;
	label: string;
	value: string;
	tooltipText?: string;
	highlight: string;
}

export const WeatherDetailItem: React.FC<WeatherDetailItemProps> = ({
	icon,
	label,
	value,
	tooltipText,
	highlight,
}) => {
	return (
		<Tooltip.Provider delayDuration={300}>
			<Tooltip.Root>
				<Tooltip.Trigger className="flex w-full cursor-help flex-row items-start justify-between rounded-md bg-[hsl(0_0%_0%/0.16)] p-2 px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[hsl(0_0%_100%)]">
					<span className="flex flex-col">
						<span className="w-fit text-sm text-[hsl(0_0%_100%/0.85)]">{label}</span>
						<span className="w-fit font-medium text-[hsl(0_0%_100%)]">{value}</span>
					</span>
					<span style={{ color: highlight }}>{icon}</span>
				</Tooltip.Trigger>
				{tooltipText && (
					<Tooltip.Portal>
						<Tooltip.Content sideOffset={6} className="z-50 max-w-xs rounded-sm bg-foreground px-2.5 py-1.5 text-xs text-background">
							{tooltipText}
						</Tooltip.Content>
					</Tooltip.Portal>
				)}
			</Tooltip.Root>
		</Tooltip.Provider>
	);
};
