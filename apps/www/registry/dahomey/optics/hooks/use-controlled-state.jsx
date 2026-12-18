/**
 * Use controlled state, from Optics (https://optics.agusmayol.com.ar).
 * Copyright (c) 2025 Agustín Mayol. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useControlledState(props) {
	const { value, defaultValue, onChange } = props;

	const [state, setInternalState] = React.useState(
		value !== undefined ? value : defaultValue,
	);

	React.useEffect(() => {
		if (value !== undefined) setInternalState(value);
	}, [value]);

	const setState = React.useCallback(
		(next, ...args) => {
			setInternalState(next);
			onChange?.(next, ...args);
		},
		[onChange],
	);

	return [state, setState];
}
