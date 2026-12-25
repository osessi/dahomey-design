"use client";

/**
 * Carte d'automatisation, from Gaia UI (https://ui.heygaia.io).
 * Copyright (c) 2026 The Experience Company. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { FC } from "react";
import { LoaderCircle, Play, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

// Tool category icons with colors
export interface ToolCategoryConfig {
	icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
	imageUrl?: string;
	bgColor: string;
	iconColor: string;
}

// Default configuration
const defaultToolCategoryConfig: Record<string, ToolCategoryConfig> = {
	productivity: {
		bgColor: "bg-brand-3/15",
		iconColor: "text-brand-3",
	},
	documents: {
		bgColor: "bg-primary/15",
		iconColor: "text-primary",
	},
	development: {
		bgColor: "bg-primary/15",
		iconColor: "text-brand-3",
	},
	memory: {
		bgColor: "bg-brand-2/15",
		iconColor: "text-brand-2",
	},
	creative: {
		bgColor: "bg-brand-2/15",
		iconColor: "text-brand-2",
	},
	goal_tracking: {
		bgColor: "bg-brand-3/15",
		iconColor: "text-brand-3",
	},
	notifications: {
		bgColor: "bg-primary/15",
		iconColor: "text-primary",
	},
	email: {
		bgColor: "bg-primary/15",
		iconColor: "text-primary",
	},
	calendar: {
		bgColor: "bg-brand-2/15",
		iconColor: "text-brand-2",
	},
	search: {
		bgColor: "bg-brand-3/15",
		iconColor: "text-brand-3",
	},
	general: {
		bgColor: "bg-surface-3",
		iconColor: "text-muted-foreground",
	},
};

export interface WorkflowStep {
	id: string;
	title: string;
	description?: string;
	toolCategory: string;
}

export interface WorkflowCardProps {
	title: string;
	description?: string;
	steps: WorkflowStep[];
	totalExecutions?: number;
	isActivated?: boolean;
	triggerLabel?: string;
	variant?: "user" | "explore" | "suggestion";
	actionLabel?: string;
	isLoading?: boolean;
	onAction?: () => void;
	onClick?: () => void;
	showDescriptionAsTooltip?: boolean;
	className?: string;
	categoryConfig?: Record<string, ToolCategoryConfig>;
}

const formatRunCount = (count: number): string => {
	if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M runs`;
	if (count >= 1000) return `${(count / 1000).toFixed(1)}K runs`;
	return `${count} runs`;
};

// Simple category icon component
const CategoryIcon: FC<{
	category: string;
	className?: string;
	config?: Record<string, ToolCategoryConfig>;
}> = ({ category, className, config = defaultToolCategoryConfig }) => {
	const categoryConfig =
		config[category] || config.general || defaultToolCategoryConfig.general;

	return (
		<div className={cn("rounded-lg p-1.5", categoryConfig.bgColor, className)}>
			<div
				className={cn(
					"h-5 w-5 rounded overflow-hidden flex items-center justify-center",
					categoryConfig.iconColor,
				)}
			>
				{categoryConfig.imageUrl ? (
					// eslint-disable-next-line @next/next/no-img-element -- plain image, so the card works outside Next
					<img
						src={categoryConfig.imageUrl}
						alt=""
						width={20}
						height={20}
						className="h-full w-full object-cover"
					/>
				) : categoryConfig.icon ? (
					typeof categoryConfig.icon === "function" ? (
						<categoryConfig.icon className="h-full w-full" />
					) : (
						categoryConfig.icon
					)
				) : (
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						className="h-full w-full"
					>
						<title>{category}</title>
						<circle cx="12" cy="12" r="3" />
						<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
					</svg>
				)}
			</div>
		</div>
	);
};

export const WorkflowCard: FC<WorkflowCardProps> = ({
	title,
	description,
	steps,
	totalExecutions = 0,
	isActivated = false,
	triggerLabel,
	variant = "explore",
	actionLabel,
	isLoading = false,
	onAction,
	onClick,
	showDescriptionAsTooltip = false,
	className,
	categoryConfig,
}) => {
	const categories = [...new Set(steps.map((step) => step.toolCategory))];
	const displayIcons = categories.slice(0, 3);

	const buttonLabel = actionLabel || (variant === "user" ? "Run" : "Create");
	const buttonVariant = variant === "user" ? "flat" : "solid";

	return (
		<div
			className={cn(
				"group relative z-[1] flex h-full min-h-fit w-full flex-col gap-2 rounded-xl border border-border bg-surface-1 p-4 text-foreground transition-colors select-none",
				onClick && "hover:bg-surface-2",
				className,
			)}
		>
			{/* Tool icons with rotation effect */}
			<div className="flex items-start justify-between">
				<div className="flex items-center gap-2">
					<div className="flex min-h-8 items-center -space-x-1.5">
						{displayIcons.map((category, index) => (
							<div
								key={category}
								className="relative flex min-w-8 items-center justify-center"
								style={{
									transform:
										displayIcons.length > 1
											? index % 2 === 0
												? "rotate(8deg)"
												: "rotate(-8deg)"
											: "none",
									zIndex: index,
								}}
							>
								<CategoryIcon category={category} config={categoryConfig} />
							</div>
						))}
						{categories.length > 3 && (
							<div className="z-[0] flex size-[34px] min-h-[34px] min-w-[34px] items-center justify-center rounded-lg bg-surface-3 text-sm text-muted-foreground">
								+{categories.length - 3}
							</div>
						)}
					</div>
				</div>

				{/* Activation status */}
				{variant === "user" && (
					<span
						className={cn(
							"rounded-full px-2 py-0.5 text-xs",
							isActivated
								? "bg-brand-3/15 text-[color-mix(in_srgb,var(--brand-3)_55%,var(--foreground))]"
								: "bg-surface-3 text-muted-foreground",
						)}
					>
						{isActivated ? "Active" : "Inactive"}
					</span>
				)}
			</div>

			{/* Title and description */}
			<div>
				<h3 className="line-clamp-2 text-start text-lg font-medium">
					{onClick ? (
						<button type="button" onClick={onClick} className="cursor-pointer text-start outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring">
							{title}
						</button>
					) : (
						title
					)}
				</h3>
				{!showDescriptionAsTooltip && description && (
					<div className="mt-1 line-clamp-2 text-start min-h-8 flex-1 text-xs text-muted-foreground">
						{description}
					</div>
				)}
			</div>

			{/* Footer */}
			<div className="mt-auto">
				<div className="mt-1 flex items-center justify-between gap-2">
					<div className="space-y-1">
						{/* Trigger label */}
						{triggerLabel && (
							<div className="flex items-center gap-1 text-xs text-muted-foreground">
								<Zap size={12} aria-hidden="true" />
								<span>{triggerLabel}</span>
							</div>
						)}

						{/* Execution count */}
						{totalExecutions > 0 && (
							<div className="flex items-center gap-1 text-xs text-muted-foreground">
								<Play size={12} aria-hidden="true" />
								<span className="text-nowrap">
									{formatRunCount(totalExecutions)}
								</span>
							</div>
						)}
					</div>

					{/* Action button */}
					{onAction && (
						<button
							type="button"
							onClick={onAction}
							disabled={isLoading}
							className={cn(
								"relative z-10 flex items-center gap-2 rounded-md px-4 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring text-sm font-medium transition-colors",
								buttonVariant === "solid"
									? "bg-primary text-primary-foreground hover:bg-primary/90"
									: "bg-primary/15 text-[color-mix(in_srgb,var(--primary)_65%,var(--foreground))] hover:bg-primary/25",
								isLoading && "opacity-50 cursor-not-allowed",
							)}
						>
							{isLoading ? (
								<LoaderCircle size={16} role="status" aria-label="Loading" className="animate-spin motion-reduce:animate-none" />
							) : (
								<>
									{buttonLabel}
									<Zap size={16} aria-hidden="true" />
								</>
							)}
						</button>
					)}
				</div>
			</div>
		</div>
	);
};
