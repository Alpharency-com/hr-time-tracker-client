import { describe, expect, it } from 'vitest';
import { moonPhase, moonSvgDataUri, yaldaNight } from '../yaldaMoon';

describe('yaldaMoon', () => {
	it('new and full moon', () => {
		expect(moonPhase(new Date('2026-12-09T00:51Z')).fraction).toBeLessThan(0.01);
		expect(moonPhase(new Date('2026-12-24T01:28Z')).fraction).toBeGreaterThan(0.99);
	});
	it('waxing gibbous on Yalda 2026, waning after full', () => {
		const p = moonPhase(new Date('2026-12-21T16:30Z'));
		expect(p.fraction).toBeGreaterThan(0.9);
		expect(p.fraction).toBeLessThan(0.97);
		expect(p.waxing).toBe(true);
		expect(moonPhase(new Date('2026-12-30T00:00Z')).waxing).toBe(false);
	});
	it('yaldaNight finds 30 Azar of the Shamsi year', () => {
		expect(yaldaNight('2026-12-07').toISOString()).toBe('2026-12-21T16:30:00.000Z');
		expect(yaldaNight('2027-03-01').toISOString()).toBe('2026-12-21T16:30:00.000Z');
	});
	it('svg data uri', () => {
		expect(
			moonSvgDataUri({ fraction: 0.5, waxing: true }).startsWith('url("data:image/svg+xml,')
		).toBe(true);
	});
});
