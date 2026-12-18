"use client";

/**
 * Guided Tour demo, from Optics (https://optics.agusmayol.com.ar).
 * Copyright (c) 2025 Agustín Mayol. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GuidedTour as GuidedTourJs, GuidedTourOverlay as GuidedTourOverlayJs, GuidedTourProvider as GuidedTourProviderJs, GuidedTourStep as GuidedTourStepJs, GuidedTourTrigger as GuidedTourTriggerJs } from "@/registry/dahomey/optics/guided-tour";
import { Button as ButtonJs } from "@/registry/dahomey/optics/button";
import { Input as InputJs } from "@/registry/dahomey/optics/input";
import { Label as LabelJs } from "@/registry/dahomey/optics/label";
import { HelpCircle } from "lucide-react";




import type { ComponentType as UntypedComponent } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped JavaScript components
type Untyped = UntypedComponent<any>;
const GuidedTour = GuidedTourJs as Untyped;
const GuidedTourOverlay = GuidedTourOverlayJs as Untyped;
const GuidedTourProvider = GuidedTourProviderJs as Untyped;
const GuidedTourStep = GuidedTourStepJs as Untyped;
const GuidedTourTrigger = GuidedTourTriggerJs as Untyped;
const Button = ButtonJs as Untyped;
const Input = InputJs as Untyped;
const Label = LabelJs as Untyped;

const demoComponent = (
	<GuidedTourProvider>
		<GuidedTour>
			<GuidedTourOverlay />
			<div className="flex flex-col items-center gap-4 w-full max-w-md">
				<GuidedTourTrigger
					tourId="demo-tour"
					render={
						<Button>
							<HelpCircle className="mr-2" />
							Start Demo Tour
						</Button>
					}
				/>

				<div className="w-full flex items-stretch justify-center gap-8">
					<GuidedTourStep
						tourId="demo-tour"
						step={1}
						content={
							<div>
								<h3 className="font-semibold mb-2 text-base">
									Welcome to the Tour
								</h3>
								<p className="text-sm text-muted-foreground">
									This is the first step. Here you can see how the guided tour
									component works.
								</p>
							</div>
						}
					>
						<div className="p-4 border rounded-lg bg-background space-y-2">
							<Label>Step 1: Input Field</Label>
							<Input placeholder="Type something here..." />
						</div>
					</GuidedTourStep>

					<GuidedTourStep
						tourId="demo-tour"
						step={2}
						content={
							<div>
								<h3 className="font-semibold mb-2 text-base">Second Step</h3>
								<p className="text-sm text-muted-foreground">
									This is the second element of the tour. You can continue
									navigating between steps.
								</p>
							</div>
						}
					>
						<div className="p-4 border rounded-lg bg-background space-y-2">
							<Label>Step 2: Action Button</Label>
							<Button className="w-full">Click Here</Button>
						</div>
					</GuidedTourStep>

					<GuidedTourStep
						tourId="demo-tour"
						step={3}
						content={
							<div>
								<h3 className="font-semibold mb-2 text-base">Last Step</h3>
								<p className="text-sm text-muted-foreground">
									This is the last step of the tour. Press "Finish" to complete
									the tour.
								</p>
							</div>
						}
					>
						<div className="p-4 border rounded-lg bg-background space-y-2">
							<Label>Step 3: Completion</Label>
							<Button variant="secondary" className="w-full">
								Complete
							</Button>
						</div>
					</GuidedTourStep>
				</div>
			</div>
		</GuidedTour>
	</GuidedTourProvider>
);


export default function Demo() {
	return demoComponent;
}
