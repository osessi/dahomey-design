"use client";

/**
 * Carte météo à prévisions, from Gaia UI (https://ui.heygaia.io).
 * Copyright (c) 2026 The Experience Company. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type React from "react";
import { useMemo, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Droplet, Eye, MapPin, Moon, Sun, Sunrise, Sunset, Thermometer, Tornado, Wind } from "lucide-react";
import { cn } from "@/lib/utils";
import { WeatherDetailItem } from "./weather-detail-item";

export interface WeatherLocation {
	city: string;
	country: string | null;
	region: string | null;
}

export interface WeatherMain {
	temp: number;
	feels_like: number;
	temp_min: number;
	temp_max: number;
	pressure: number;
	humidity: number;
}

export interface WeatherWind {
	speed: number;
	deg: number;
}

export interface WeatherCondition {
	id: number;
	main: string;
	description: string;
	icon: string;
}

export interface WeatherSys {
	country: string;
	sunrise: number;
	sunset: number;
}

export interface ForecastDay {
	date: string;
	timestamp: number;
	temp_min: number;
	temp_max: number;
	humidity: number;
	weather: {
		main: string;
		description: string;
		icon: string;
	};
}

export interface WeatherData {
	coord?: {
		lon: number;
		lat: number;
	};
	weather: WeatherCondition[];
	main: WeatherMain;
	visibility?: number;
	wind: WeatherWind;
	dt: number;
	sys: WeatherSys;
	timezone: number;
	name: string;
	location: WeatherLocation;
	forecast?: ForecastDay[];
}

export interface WeatherCardProps {
	weatherData: WeatherData;
	className?: string;
	showForecast?: boolean;
	showDetails?: boolean;
	defaultUnit?: "celsius" | "fahrenheit";
}

// Helper function to convert timestamp to readable time
const formatTime = (timestamp: number, timezone: number): string => {
	const date = new Date((timestamp + timezone) * 1000);
	return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
};

// Helper function to convert celsius to fahrenheit
const celsiusToFahrenheit = (celsius: number): number => {
	return (celsius * 9) / 5 + 32;
};

// Helper function to get day of week from date string
const getDayOfWeek = (dateStr: string): string => {
	const date = new Date(dateStr);
	return date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
};

// Helper function to get weather icon component
const getWeatherIcon = (main: string, className: string = "", fill = "") => {
	switch (main.toLowerCase()) {
		case "thunderstorm":
			return <CloudLightning className={className} color={fill} />;
		case "drizzle":
			return <CloudDrizzle className={className} color={fill} />;
		case "rain":
			return <CloudRain className={className} color={fill} />;
		case "snow":
			return <CloudSnow className={className} color={fill} />;
		case "haze":
			return <Sun className={className} color={fill} />;
		case "mist":
		case "smoke":
		case "dust":
		case "sand":
		case "ash":
		case "squall":
			return <CloudFog className={className} color={fill} />;
		case "fog":
			return <CloudFog className={className} color={fill} />;
		case "tornado":
			return <Tornado className={className} color={fill} />;
		case "clear":
			return <Sun className={className} fill={fill} color={fill} />;
		case "clouds":
			return <Cloud className={className} color={"hsl(220 13% 91%)"} />;
		default:
			return <Cloud className={className} color={"hsl(220 13% 91%)"} />;
	}
};

export const WeatherCard: React.FC<WeatherCardProps> = ({
	weatherData,
	className,
	showForecast = true,
	showDetails = true,
	defaultUnit = "celsius",
}) => {
	const [useFahrenheit, setUseFahrenheit] = useState(
		defaultUnit === "fahrenheit",
	);
	const [forecastExpanded, setForecastExpanded] = useState(true);
	const [detailsExpanded, setDetailsExpanded] = useState(false);

	const temp = weatherData.main.temp;
	const feelsLike = weatherData.main.feels_like;
	const weatherId = weatherData.weather[0].id;
	const sunriseTime = formatTime(weatherData.sys.sunrise, weatherData.timezone);
	const sunsetTime = formatTime(weatherData.sys.sunset, weatherData.timezone);

	// Convert temperature based on selected unit
	const displayTemp = useFahrenheit
		? Math.round(celsiusToFahrenheit(temp))
		: Math.round(temp);

	const displayFeelsLike = useFahrenheit
		? Math.round(celsiusToFahrenheit(feelsLike))
		: Math.round(feelsLike);

	// Determine the weather theme based on weather conditions
	const weatherTheme = useMemo(() => {
		// weather condition codes: https://openweathermap.org/weather-conditions
		if (weatherId >= 200 && weatherId < 300) {
			return {
				name: "Thunderstorm",
				icon: <CloudLightning className="h-16 w-16" color="hsl(46 97% 65%)" />,
				sky: "bg-[hsl(263_40%_26%)]",
				colorCode: "hsl(46 97% 65%)",
			};
		} else if (weatherId >= 300 && weatherId < 400) {
			return {
				name: "Drizzle",
				icon: <CloudDrizzle className="h-16 w-16" color="hsl(212 96% 78%)" />,
				sky: "bg-[hsl(215_45%_32%)]",
				colorCode: "hsl(212 96% 78%)",
			};
		} else if (weatherId >= 500 && weatherId < 600) {
			return {
				name: "Rain",
				icon: <CloudRain className="h-16 w-16" color="hsl(212 96% 82%)" />,
				sky: "bg-[hsl(217_50%_26%)]",
				colorCode: "hsl(212 96% 82%)",
			};
		} else if (weatherId >= 600 && weatherId < 700) {
			return {
				name: "Snow",
				icon: <CloudSnow className="h-16 w-16" color="hsl(204 94% 94%)" />,
				sky: "bg-[hsl(214_42%_36%)]",
				colorCode: "hsl(204 94% 94%)",
			};
		} else if (weatherId >= 700 && weatherId < 800) {
			// Atmospheric conditions
			if (weatherId === 701) {
				return {
					name: "Mist",
					icon: <CloudFog className="h-16 w-16" color="hsl(216 12% 84%)" />,
					sky: "bg-[hsl(215_16%_36%)]",
					colorCode: "hsl(216 12% 84%)",
				};
			} else if (weatherId === 711) {
				return {
					name: "Smoke",
					icon: <CloudFog className="h-16 w-16" color="hsl(216 12% 80%)" />,
					sky: "bg-[hsl(220_9%_30%)]",
					colorCode: "hsl(216 12% 80%)",
				};
			} else if (weatherId === 721) {
				return {
					name: "Haze",
					icon: <Sun className="h-16 w-16" color="hsl(48 97% 77%)" />,
					sky: "bg-[hsl(28_55%_28%)]",
					colorCode: "hsl(48 97% 77%)",
				};
			} else if (weatherId === 731 || weatherId === 761) {
				return {
					name: "Dust",
					icon: <CloudFog className="h-16 w-16" color="hsl(53 98% 77%)" />,
					sky: "bg-[hsl(36_50%_26%)]",
					colorCode: "hsl(53 98% 77%)",
				};
			} else if (weatherId === 741) {
				return {
					name: "Fog",
					icon: <CloudFog className="h-16 w-16" color="hsl(216 12% 84%)" />,
					sky: "bg-[hsl(217_12%_34%)]",
					colorCode: "hsl(216 12% 84%)",
				};
			} else if (weatherId === 751) {
				return {
					name: "Sand",
					icon: <CloudFog className="h-16 w-16" color="hsl(31 97% 78%)" />,
					sky: "bg-[hsl(20_52%_30%)]",
					colorCode: "hsl(31 97% 78%)",
				};
			} else if (weatherId === 762) {
				return {
					name: "Volcanic Ash",
					icon: <CloudFog className="h-16 w-16" color="hsl(240 5% 84%)" />,
					sky: "bg-[hsl(240_5%_26%)]",
					colorCode: "hsl(240 5% 84%)",
				};
			} else if (weatherId === 771) {
				return {
					name: "Squall",
					icon: <Wind className="h-16 w-16" color="hsl(212 96% 78%)" />,
					sky: "bg-[hsl(217_55%_34%)]",
					colorCode: "hsl(212 96% 78%)",
				};
			} else if (weatherId === 781) {
				return {
					name: "Tornado",
					icon: <Tornado className="h-16 w-16" color="hsl(213 27% 84%)" />,
					sky: "bg-[hsl(215_24%_22%)]",
					colorCode: "hsl(213 27% 84%)",
				};
			} else {
				return {
					name: "Atmosphere",
					icon: <CloudFog className="h-16 w-16" color="hsl(216 12% 84%)" />,
					sky: "bg-[hsl(215_16%_33%)]",
					colorCode: "hsl(216 12% 84%)",
				};
			}
		} else if (weatherId === 800) {
			return {
				name: "Clear",
				icon: <Sun className="h-16 w-16" color="hsl(43 96% 68%)" />,
				sky: "bg-[hsl(18_65%_33%)]",
				colorCode: "hsl(43 96% 68%)",
			};
		} else if (weatherId >= 801 && weatherId <= 802) {
			return {
				name: "Partly Cloudy",
				icon: <Cloud className="h-16 w-16" color="hsl(220 13% 91%)" />,
				sky: "bg-[hsl(214_58%_36%)]",
				colorCode: "hsl(220 13% 91%)",
			};
		} else if (weatherId >= 803 && weatherId <= 804) {
			return {
				name: "Cloudy",
				icon: <Cloud className="h-16 w-16" color="hsl(220 13% 91%)" />,
				sky: "bg-[hsl(215_20%_33%)]",
				colorCode: "hsl(220 13% 91%)",
			};
		} else {
			return {
				name: "Unknown",
				icon: <Cloud className="h-16 w-16" color="hsl(220 13% 91%)" />,
				sky: "bg-[hsl(215_20%_33%)]",
				colorCode: "hsl(220 13% 91%)",
			};
		}
	}, [weatherId]);

	return (
		<div
			className={cn(
				"relative w-full overflow-hidden rounded-xl p-6 sm:max-w-md",
				weatherTheme.sky,
				className,
			)}
		>
			{/* Location Info */}
			<div className="mb-3 flex items-start justify-between gap-10">
				<div className="flex items-start">
					<MapPin
						aria-hidden="true"
						size={20}
						className="relative top-1 mr-2 text-[hsl(0_0%_100%)]"
					/>
					<div>
						<h2 className="flex items-center text-xl font-bold text-[hsl(0_0%_100%)]">
							{weatherData.location.city}
							{weatherData.location.region
								? `, ${weatherData.location.region}`
								: ""}
						</h2>
						<p className="text-xs" style={{ color: weatherTheme.colorCode }}>
							{weatherData.location.country}
						</p>
					</div>
				</div>

				<div className="flex items-center">
					<Popover.Root>
						<Popover.Trigger
							aria-label="Temperature unit"
							className="grid size-8 place-items-center rounded-full bg-[hsl(0_0%_100%/0.1)] text-[hsl(0_0%_100%)] outline-none hover:bg-[hsl(0_0%_100%/0.2)] focus-visible:ring-2 focus-visible:ring-[hsl(0_0%_100%)]"
						>
							<Thermometer size={18} aria-hidden="true" />
						</Popover.Trigger>
						<Popover.Portal>
						<Popover.Content align="end" sideOffset={6} aria-label="Temperature unit" className="z-50 w-40 rounded-lg border border-border bg-popover p-2 text-popover-foreground">
							<p className="px-1 pb-2 text-xs text-muted-foreground">Temperature unit</p>
							<div className="flex items-center gap-1">
							<button type="button" aria-pressed={!useFahrenheit} onClick={() => setUseFahrenheit(false)} className={cn("h-8 flex-1 rounded-sm text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", !useFahrenheit ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
								°C
							</button>
							<button type="button" aria-pressed={useFahrenheit} onClick={() => setUseFahrenheit(true)} className={cn("h-8 flex-1 rounded-sm text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", useFahrenheit ? "bg-primary text-primary-foreground" : "hover:bg-accent")}>
								°F
							</button>
							</div>
						</Popover.Content>
						</Popover.Portal>
					</Popover.Root>
				</div>
			</div>

			{/* Main Weather Display */}
			<div className="mb-2 flex items-center justify-between gap-5">
				<div className="flex items-center justify-center">
					{weatherTheme.icon}
				</div>

				<div>
					<div className="flex items-baseline">
						<span className="text-4xl font-bold text-[hsl(0_0%_100%)]">
							{displayTemp}°
						</span>
						<span className="ml-1 text-sm font-medium text-[hsl(0_0%_100%/0.85)]">
							{useFahrenheit ? "F" : "C"}
						</span>
					</div>
					<p
						className="text-xs"
						style={{ color: weatherTheme.colorCode }}
					>
						Feels like: {displayFeelsLike}°
					</p>
				</div>

				<p className="capitalize font-medium text-[hsl(0_0%_100%)]">
					{weatherData.weather[0].description}
				</p>
			</div>

			{/* Weather Forecast */}
			{showForecast &&
				weatherData.forecast &&
				weatherData.forecast.length > 0 && (
					<div className="mt-4">
						<button
							type="button"
							aria-expanded={forecastExpanded}
							onClick={() => setForecastExpanded(!forecastExpanded)}
							className="mb-2 flex w-full items-center justify-between text-sm font-normal text-[hsl(0_0%_100%)]"
						>
							<span>Weekly Forecast</span>
							<ChevronDown aria-hidden="true" className={cn("size-4 transition-transform motion-reduce:transition-none", forecastExpanded && "rotate-180")} />
						</button>
						{forecastExpanded && (
							<div className="space-y-2 pb-2">
								{weatherData.forecast.map((day, idx) => {
									const dayTemp = useFahrenheit
										? Math.round(celsiusToFahrenheit(day.temp_max))
										: Math.round(day.temp_max);
									const nightTemp = useFahrenheit
										? Math.round(celsiusToFahrenheit(day.temp_min))
										: Math.round(day.temp_min);

									return (
										<div
											key={idx}
											className="flex items-center justify-start rounded-md bg-[hsl(0_0%_0%/0.16)] px-2 py-1 text-[hsl(0_0%_100%)]"
										>
											<div className="flex w-full flex-1 items-center justify-start gap-2">
												<div className="flex items-center justify-center">
													{getWeatherIcon(
														day.weather.main,
														"size-6",
														weatherTheme.colorCode,
													)}
												</div>
												<div className="w-24">
													<span className="font-semibold text-[hsl(0_0%_100%)]">
														{getDayOfWeek(day.date)}
													</span>
												</div>
											</div>

											<div className="flex w-24 justify-end">
												<div className="flex flex-row items-end gap-2">
													<div className="flex items-center">
														<Sun
															className="mr-1.5 size-5"
															color="hsl(46 97% 65%)"
															fill="hsl(46 97% 65%)"
														/>
														<span className="w-8 font-medium text-[hsl(0_0%_100%)]">
															<span className="sr-only">High </span>{dayTemp}°
														</span>
													</div>
													<div className="mt-1 flex items-center">
														<Moon
															className="mr-1.5 size-5"
															color="hsl(212 96% 78%)"
															fill="hsl(212 96% 78%)"
														/>
														<span className="w-8 text-[hsl(0_0%_100%/0.85)]">
															<span className="sr-only">Low </span>{nightTemp}°
														</span>
													</div>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						)}
					</div>
				)}

			{/* Weather Details */}
			{showDetails && (
				<div className="mt-4">
					<button
						type="button"
						aria-expanded={detailsExpanded}
						onClick={() => setDetailsExpanded(!detailsExpanded)}
						className="mb-2 flex w-full items-center justify-between text-sm font-normal text-[hsl(0_0%_100%)]"
					>
						<span>Additional Information</span>
						<ChevronDown aria-hidden="true" className={cn("size-4 transition-transform motion-reduce:transition-none", detailsExpanded && "rotate-180")} />
					</button>
					{detailsExpanded && (
						<div className="mt-2 grid grid-cols-3 gap-2">
							{[
								{
									icon: (
										<Wind
											className="h-6 w-6"
											color={weatherTheme.colorCode}
										/>
									),
									label: "Wind",
									value: `${weatherData.wind.speed} m/s`,
									tooltipText: "Wind speed in meters per second",
								},
								{
									icon: (
										<Droplet
											className="h-6 w-6"
											color={weatherTheme.colorCode}
										/>
									),
									label: "Humidity",
									value: `${weatherData.main.humidity}%`,
									tooltipText: "Amount of water vapor in the air",
								},
								...(weatherData.visibility
									? [
											{
												icon: (
													<Eye
														className="h-6 w-6"
														color={weatherTheme.colorCode}
													/>
												),
												label: "Visibility",
												value: `${(weatherData.visibility / 1000).toFixed(
													1,
												)} km`,
												tooltipText: "Maximum visibility distance",
											},
										]
									: []),
								{
									icon: (
										<Cloud
											className="h-6 w-6"
											color={weatherTheme.colorCode}
										/>
									),
									label: "Pressure",
									value: `${weatherData.main.pressure} hPa`,
									tooltipText: "Atmospheric pressure in hectopascals",
								},
								{
									icon: (
										<Sunrise
											size={24}
											color={weatherTheme.colorCode}
										/>
									),
									label: "Sunrise",
									value: sunriseTime,
									tooltipText: "Time when the sun rises above the horizon",
								},
								{
									icon: (
										<Sunset
											size={24}
											color={weatherTheme.colorCode}
										/>
									),
									label: "Sunset",
									value: sunsetTime,
									tooltipText: "Time when the sun disappears below the horizon",
								},
							].map((detail, index) => (
								<WeatherDetailItem
									key={index}
									icon={detail.icon}
									label={detail.label}
									value={detail.value}
									tooltipText={detail.tooltipText}
									highlight={weatherTheme.colorCode}
								/>
							))}
						</div>
					)}
				</div>
			)}
		</div>
	);
};
