import { describe, expect, it } from 'vitest';
import { formatShamsiMonthRange, toShamsiParts } from '$lib/jalali';

describe('toShamsiParts', () => {
	it('converts December 2026 reference dates accurately', () => {
		expect(toShamsiParts(2026, 12, 1)).toEqual({
			day: '۱۰',
			month: 'آذر',
			year: '۱۴۰۵',
			formatted: '۱۰ آذر ۱۴۰۵'
		});
		expect(toShamsiParts(2026, 12, 7)).toEqual({
			day: '۱۶',
			month: 'آذر',
			year: '۱۴۰۵',
			formatted: '۱۶ آذر ۱۴۰۵'
		});
		expect(toShamsiParts(2026, 12, 21)).toEqual({
			day: '۳۰',
			month: 'آذر',
			year: '۱۴۰۵',
			formatted: '۳۰ آذر ۱۴۰۵'
		});
		expect(toShamsiParts(2026, 12, 22)).toEqual({
			day: '۱',
			month: 'دی',
			year: '۱۴۰۵',
			formatted: '۱ دی ۱۴۰۵'
		});
	});

	it('handles Persian leap year 1403 vs non-leap year 1404 Nowruz transitions', () => {
		expect(toShamsiParts(2025, 3, 20).formatted).toBe('۳۰ اسفند ۱۴۰۳');
		expect(toShamsiParts(2025, 3, 21).formatted).toBe('۱ فروردین ۱۴۰۴');
		expect(toShamsiParts(2026, 3, 20).formatted).toBe('۲۹ اسفند ۱۴۰۴');
		expect(toShamsiParts(2026, 3, 21).formatted).toBe('۱ فروردین ۱۴۰۵');
	});
});

describe('formatShamsiMonthRange', () => {
	it('formats a Gregorian month spanning two Shamsi months in the same year', () => {
		expect(formatShamsiMonthRange(2026, 11)).toBe('آذر – دی ۱۴۰۵');
	});

	it('formats a Gregorian month crossing Nowruz into a new Shamsi year', () => {
		expect(formatShamsiMonthRange(2026, 2)).toBe('اسفند ۱۴۰۴ – فروردین ۱۴۰۵');
	});
});
