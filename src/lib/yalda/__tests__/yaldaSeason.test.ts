import { describe, it, expect } from 'vitest';
import { decideSeasonTheme, isYaldaSeason } from '../yaldaSeason';
import { toShamsiParts } from '../../jalali';

// Shamsi 1405: 28 Azar = 2026-12-19 ... 1 Dey = 2026-12-22
const BEFORE = '2026-12-10';
const D27 = '2026-12-18';
const D28 = '2026-12-19';
const MID = '2026-12-21';
const DEY1 = '2026-12-22';
const DEY2 = '2026-12-23';

describe('yaldaSeason', () => {
	it('boundary dates map to the expected Shamsi days', () => {
		const f = (iso: string) => {
			const [y, m, d] = iso.split('-').map(Number);
			return toShamsiParts(y, m, d).formatted;
		};
		expect(f(D27)).toBe('۲۷ آذر ۱۴۰۵');
		expect(f(D28)).toBe('۲۸ آذر ۱۴۰۵');
		expect(f(MID)).toBe('۳۰ آذر ۱۴۰۵');
		expect(f(DEY1)).toBe('۱ دی ۱۴۰۵');
		expect(f(DEY2)).toBe('۲ دی ۱۴۰۵');
	});

	it('season boundaries', () => {
		expect(isYaldaSeason(D27)).toBe(false);
		expect(isYaldaSeason(D28)).toBe(true);
		expect(isYaldaSeason(DEY1)).toBe(true);
		expect(isYaldaSeason(DEY2)).toBe(false);
	});

	it('before season: no change', () => {
		expect(decideSeasonTheme(BEFORE, 'dark', null)).toEqual({ theme: null, state: null });
	});

	it('first day in season switches and remembers previous theme', () => {
		expect(decideSeasonTheme(D28, 'dark', null)).toEqual({
			theme: 'yalda',
			state: { year: 1405, prevTheme: 'dark' }
		});
	});

	it('user switched away mid-season: not forced again', () => {
		const state = { year: 1405, prevTheme: 'dark' };
		expect(decideSeasonTheme(MID, 'light', state)).toEqual({ theme: null, state });
	});

	it('already yalda: prevTheme null, nothing restored later', () => {
		const r = decideSeasonTheme(D28, 'yalda', null);
		expect(r.state).toEqual({ year: 1405, prevTheme: null });
		expect(decideSeasonTheme(DEY2, 'yalda', r.state).theme).toBeNull();
	});

	it('after season restores previous theme', () => {
		expect(decideSeasonTheme(DEY2, 'yalda', { year: 1405, prevTheme: 'dark' })).toEqual({
			theme: 'dark',
			state: { year: 1405, prevTheme: null }
		});
	});

	it('after season but user changed theme: no restore, prevTheme cleared', () => {
		expect(decideSeasonTheme(DEY2, 'light', { year: 1405, prevTheme: 'dark' })).toEqual({
			theme: null,
			state: { year: 1405, prevTheme: null }
		});
	});
});
