export interface YaldaSeasonState {
	year: number; // Shamsi year the auto-switch last ran for
	prevTheme: string | null;
}

const fmt = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
	timeZone: 'UTC',
	year: 'numeric',
	month: 'numeric',
	day: 'numeric'
});

/** Numeric Shamsi parts for a Gregorian 'YYYY-MM-DD' (already the Tehran date). */
export function shamsi(todayIso: string) {
	const [y, m, d] = todayIso.split('-').map(Number);
	const p = Object.fromEntries(
		fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12))).map((x) => [x.type, Number(x.value)])
	);
	return { year: p.year, month: p.month, day: p.day };
}

/** 28 Azar .. 1 Dey inclusive. */
export function isYaldaSeason(todayIso: string): boolean {
	const { month, day } = shamsi(todayIso);
	return (month === 9 && day >= 28) || (month === 10 && day <= 1);
}

export function decideSeasonTheme(
	todayIso: string,
	currentTheme: string,
	state: YaldaSeasonState | null
): { theme: string | null; state: YaldaSeasonState | null } {
	const { year } = shamsi(todayIso);
	if (isYaldaSeason(todayIso)) {
		if (state?.year === year) return { theme: null, state };
		return {
			theme: 'yalda',
			state: { year, prevTheme: currentTheme === 'yalda' ? null : currentTheme }
		};
	}
	if (state?.prevTheme) {
		return {
			theme: currentTheme === 'yalda' ? state.prevTheme : null,
			state: { ...state, prevTheme: null }
		};
	}
	return { theme: null, state };
}
