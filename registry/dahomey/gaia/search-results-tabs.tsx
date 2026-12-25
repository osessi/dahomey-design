"use client";

/**
 * Résultats de recherche en éventail, from Gaia UI (https://ui.heygaia.io).
 * Copyright (c) 2026 The Experience Company. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as Popover from "@radix-ui/react-popover";
import { Globe, Newspaper } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface ImageResult {
	url: string;
	title?: string;
}

export interface WebResult {
	title: string;
	url: string;
	content: string;
	date?: string;
}

export interface NewsResult {
	title: string;
	url: string;
	content: string;
	score?: number;
	date?: string;
}

export interface SearchResults {
	web?: WebResult[];
	images?: string[] | ImageResult[];
	news?: NewsResult[];
}

interface SearchResultsTabsProps {
	search_results: SearchResults;
	onImageClick?: (imageUrl: string) => void;
}

export function SearchResultsTabs({
	search_results,
	onImageClick,
}: SearchResultsTabsProps) {
	return (
		<div className="w-full">
			<div className="space-y-6">
				{search_results.web && search_results.web?.length > 0 && (
					<SourcesButton web={search_results.web} />
				)}

				{search_results.images && search_results.images?.length > 0 && (
					<ImageResults
						images={search_results.images}
						onImageClick={onImageClick}
					/>
				)}

				{search_results.news && search_results.news?.length > 0 && (
					<NewsResults news={search_results.news} />
				)}
			</div>
		</div>
	);
}

interface ImageResultsProps {
	images: string[] | ImageResult[];
	onImageClick?: (imageUrl: string) => void;
}

function ImageResults({ images, onImageClick }: ImageResultsProps) {
	const [validImages, setValidImages] = useState<string[]>([]);

	useEffect(() => {
		const validateImages = async () => {
			// Convert to string array if needed
			const imageUrls = images.map((img) =>
				typeof img === "string" ? img : img.url,
			);

			// Filter out obviously invalid images first
			const potentiallyValidImages = imageUrls.filter(
				(imageUrl) => imageUrl && typeof imageUrl === "string",
			);

			// Test each image by trying to load it
			const validationPromises = potentiallyValidImages.map(
				(imageUrl) =>
					new Promise<string | null>((resolve) => {
						const img = new window.Image();

						const timeoutId = setTimeout(() => {
							resolve(null); // Timeout after 5 seconds
						}, 5000);

						img.onload = () => {
							clearTimeout(timeoutId);
							resolve(imageUrl);
						};

						img.onerror = () => {
							clearTimeout(timeoutId);
							resolve(null);
						};

						img.src = imageUrl;
					}),
			);

			try {
				const results = await Promise.all(validationPromises);
				const validImageUrls = results.filter(
					(url): url is string => url !== null,
				);
				setValidImages(validImageUrls);
			} catch (error) {
				console.error("Error validating images:", error);
				setValidImages([]);
			}
		};

		if (images && images.length > 0) validateImages();
		else setValidImages([]);
	}, [images]);

	if (validImages.length === 0) {
		return null;
	}

	return (
		<div className="my-4 flex w-full max-w-2xl -space-x-8 pr-2">
			{validImages.map((imageUrl, index) => (
				<ImageItem
					key={imageUrl}
					imageUrl={imageUrl}
					index={index}
					onImageClick={onImageClick && (() => onImageClick(imageUrl))}
					totalImages={validImages.length}
				/>
			))}
		</div>
	);
}

interface ImageItemProps {
	imageUrl: string;
	index: number;
	onImageClick?: () => void;
	totalImages: number;
}

function ImageItem({
	imageUrl,
	index,
	onImageClick,
	totalImages,
}: ImageItemProps) {
	const [isLoading, setIsLoading] = useState(true);
	const reduced = useReducedMotion();
	const Tag = onImageClick ? motion.button : motion.div;

	const handleLoad = useCallback(() => {
		setIsLoading(false);
	}, []);

	return (
		<Tag
			{...(onImageClick ? { type: "button" as const, onClick: onImageClick } : {})}
			className={cn(
				"group relative block min-w-0 flex-1 overflow-hidden rounded-xl border-2 border-background transition-[rotate] duration-200 outline-none hover:rotate-0 focus-visible:rotate-0 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
				(index + 1) % 2 === 0 ? "-rotate-7" : "rotate-7",
				onImageClick && "cursor-pointer",
			)}
			style={{
				zIndex: index,
			}}
			initial={reduced ? false : { scale: 0.6, filter: "blur(10px)" }}
			animate={{ scale: 1, filter: "blur(0px)" }}
			transition={{
				delay: index * 0.1,
				duration: 0.1,
				ease: [0.19, 1, 0.22, 1],
				scale: {
					duration: 0.2,
				},
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.zIndex = (totalImages + 10).toString();
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.zIndex = index.toString();
			}}
		>
			{isLoading && (
				<div className="absolute inset-0 z-10">
					<div className="size-full bg-surface-3" />
				</div>
			)}
			{/* eslint-disable-next-line @next/next/no-img-element -- any address, so no image service */}
			<img
				src={imageUrl}
				alt={`Search result image ${index + 1}`}
				width={700}
				height={700}
				className={`aspect-square h-full w-full bg-surface-3 object-cover transition ${
					isLoading ? "opacity-0" : "opacity-100"
				}`}
				onLoad={handleLoad}
			/>
		</Tag>
	);
}

/** The site's name, without asking an outside service for its icon. */
const hostOf = (url: string) => {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
};

interface SourcesButtonProps {
	web: WebResult[];
}

function SourcesButton({ web }: SourcesButtonProps) {
	return (
		<div className="flex justify-start">
			<Popover.Root>
				<Popover.Trigger className="flex h-8 items-center gap-2 rounded-full bg-secondary pr-3 pl-1.5 text-[13px] text-secondary-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
					<span className="flex -space-x-1" aria-hidden="true">
						{web.slice(0, 4).map((result, index) => (
							<span key={index} className="grid size-5 place-items-center rounded-full bg-background text-[10px] font-semibold uppercase ring-2 ring-secondary">
								{hostOf(result.url).charAt(0)}
							</span>
						))}
					</span>
					<span className="font-medium">{web.length} sources</span>
				</Popover.Trigger>
				<Popover.Portal>
					<Popover.Content align="start" sideOffset={8} aria-label="Sources" className="z-50 w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-border bg-popover p-0 text-popover-foreground">
						<WebResults web={web} />
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		</div>
	);
}

interface NewsResultsProps {
	news: NewsResult[];
}

function NewsResults({ news }: NewsResultsProps) {
	return (
		<div className="space-y-2">
			{news.map((article, index) => (
				<div
					key={index}
					className="overflow-hidden rounded-lg border border-border bg-card p-4 transition-colors hover:bg-surface-2"
				>
					<div className="flex flex-row items-center gap-2 transition-all hover:text-primary">
						<Newspaper size={18} aria-hidden="true" className="shrink-0" />
						<h2 className="truncate text-lg font-medium">
							<a href={article.url} target="_blank" rel="noopener noreferrer">
								{article.title}
							</a>
						</h2>
					</div>
					<p className="mb-1 line-clamp-2 text-sm text-muted-foreground">
						{article.content}
					</p>
					<div className="flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
						{article.score && (
							<span className="text-xs">Score: {article.score.toFixed(2)}</span>
						)}
						{article.date && (
							<span className="text-xs">
								{new Date(article.date).toLocaleDateString("en-GB", { timeZone: "UTC" })}
							</span>
						)}
					</div>
				</div>
			))}
		</div>
	);
}

interface WebResultsProps {
	web: WebResult[];
}

function WebResults({ web }: WebResultsProps) {
	return (
		<div className="max-h-80 w-full overflow-y-auto">
			{web.map((result, index) => (
				<div
					className="w-full border-b border-border p-4 pb-3 transition-colors last:border-b-0 hover:bg-accent"
					key={index}
				>
					<a
						href={result.url}
						target="_blank"
						rel="noopener noreferrer"
						className="w-full space-y-1"
					>
						<h2 className="truncate text-sm font-medium">{result.title}</h2>
						<p className="line-clamp-2 text-xs text-muted-foreground">
							{result.content}
						</p>
						<div className="flex flex-wrap items-center gap-x-4 text-sm">
							<span className="flex items-center gap-2">
								<Globe size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
								<span className="max-w-xs truncate text-xs text-foreground/80">
									{hostOf(result.url)}
								</span>
							</span>
							{result.date && (
								<span className="text-xs text-muted-foreground">
									{new Date(result.date).toLocaleDateString("en-GB", { timeZone: "UTC" })}
								</span>
							)}
						</div>
					</a>
				</div>
			))}
		</div>
	);
}
