/**
 * Get strict context, from Optics (https://optics.agusmayol.com.ar).
 * Copyright (c) 2025 Agustín Mayol. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

function getStrictContext(name) {
	const Context = React.createContext(undefined);

	const Provider = ({ value, children }) => (
		<Context.Provider value={value}>{children}</Context.Provider>
	);

	const useSafeContext = () => {
		const ctx = React.useContext(Context);
		if (ctx === undefined) {
			throw new Error(`useContext must be used within ${name ?? "a Provider"}`);
		}
		return ctx;
	};

	return [Provider, useSafeContext];
}

export { getStrictContext };
