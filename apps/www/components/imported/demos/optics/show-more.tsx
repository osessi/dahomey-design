"use client";

/**
 * Show More demo, from Optics (https://optics.agusmayol.com.ar).
 * Copyright (c) 2025 Agustín Mayol. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShowMore as ShowMoreJs } from "@/registry/dahomey/optics/show-more";




import type { ComponentType as UntypedComponent } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- untyped JavaScript components
type Untyped = UntypedComponent<any>;
const ShowMore = ShowMoreJs as Untyped;

const demoComponent = (
	<div className="flex flex-col gap-2">
		<ShowMore
			maskColor={{
				default: "from-surface-2",
				dark: "from-surface-2",
			}}
			moreContent={
				<div className="text-base space-y-3 mt-3">
					<p>
						The pirogues leave Ganvié before sunrise. By seven the floating market is full: smoked fish, cassava, peppers and charcoal pass from boat to boat.
					</p>
					<p>
						At noon the lake goes quiet. The boats come back in the late afternoon, when the light softens over the stilt houses.
					</p>
				</div>
			}
		>
			<p className="text-base">
				Ganvié stands on stilts in the middle of Lake Nokoué. Some twenty thousand people live there, and almost everything moves by pirogue.
			</p>
		</ShowMore>
	</div>
);


export default function Demo() {
	return demoComponent;
}
