export interface ShamsiDateParts {
	day: string; // Persian digits, e.g. '۱۶'
	month: string; // Persian month name, e.g. 'آذر'
	year: string; // Persian digits, e.g. '۱۴۰۵'
	formatted: string; // Full Persian date, e.g. '۱۶ آذر ۱۴۰۵'
}

const shamsiFormatter = new Intl.DateTimeFormat('fa-IR', {
	calendar: 'persian',
	timeZone: 'UTC',
	year: 'numeric',
	month: 'long',
	day: 'numeric'
});

/**
 * Convert a Gregorian calendar date (1-based month & day) into Persian-script
 * Shamsi date parts. Uses UTC noon to avoid timezone/DST boundary shifts.
 */
export function toShamsiParts(year: number, month: number, day: number): ShamsiDateParts {
	const parts = shamsiFormatter.formatToParts(new Date(Date.UTC(year, month - 1, day, 12)));
	let d = '';
	let m = '';
	let y = '';
	for (const part of parts) {
		if (part.type === 'day') d = part.value;
		else if (part.type === 'month') m = part.value;
		else if (part.type === 'year') y = part.value;
	}
	return { day: d, month: m, year: y, formatted: `${d} ${m} ${y}` };
}

/**
 * Format the Shamsi month range covered by a Gregorian month (0-based monthIndex,
 * matching `Date.prototype.getMonth()`).
 *
 * Examples:
 * - Dec 2026 -> "آذر – دی ۱۴۰۵"
 * - Mar 2026 -> "اسفند ۱۴۰۴ – فروردین ۱۴۰۵"
 */
export function formatShamsiMonthRange(year: number, monthIndex: number): string {
	const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
	const start = toShamsiParts(year, monthIndex + 1, 1);
	const end = toShamsiParts(year, monthIndex + 1, daysInMonth);

	if (start.month === end.month && start.year === end.year) {
		return `${start.month} ${start.year}`;
	}
	if (start.year === end.year) {
		return `${start.month} – ${end.month} ${end.year}`;
	}
	return `${start.month} ${start.year} – ${end.month} ${end.year}`;
}
