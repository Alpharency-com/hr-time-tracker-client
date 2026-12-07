import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const confettiMock = vi.hoisted(() =>
	Object.assign(vi.fn(), {
		shapeFromPath: vi.fn((opts: { path: string }) => ({ type: 'path', path: opts.path })),
		shapeFromText: vi.fn((opts: { text: string }) => ({ type: 'text', text: opts.text }))
	})
);

vi.mock('canvas-confetti', () => ({
	default: confettiMock
}));

import { fireYaldaBurst, fireYaldaTimerStop } from '../yaldaConfetti';

const origins = () => confettiMock.mock.calls.map((c) => c[0].origin);

describe('yaldaConfetti', () => {
	beforeEach(() => {
		confettiMock.mockClear();
		vi.stubGlobal('window', {});
		vi.stubGlobal('document', {});
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('bursts at the given origin with reduced-motion guard on every call', () => {
		fireYaldaBurst({ x: 0.25, y: 0.75 });

		expect(confettiMock.mock.calls.length).toBeGreaterThanOrEqual(2);
		for (const [opts] of confettiMock.mock.calls) {
			expect(opts.origin).toEqual({ x: 0.25, y: 0.75 });
			expect(opts.disableForReducedMotion).toBe(true);
		}
		expect(confettiMock.shapeFromText).not.toHaveBeenCalled();
	});

	it('fires corner cannons immediately and a delayed star shower on timer stop', () => {
		fireYaldaTimerStop();

		const immediate = confettiMock.mock.calls.length;
		expect(immediate).toBeGreaterThanOrEqual(2);
		expect(origins().some((o) => o.x === 0 && o.y === 1)).toBe(true);
		expect(origins().some((o) => o.x === 1 && o.y === 1)).toBe(true);

		vi.advanceTimersByTime(300);
		expect(confettiMock.mock.calls.length).toBeGreaterThan(immediate);
		const star = confettiMock.mock.calls[immediate][0];
		expect(star.origin.y).toBe(0);
		expect(star.flat).toBe(true);

		for (const [opts] of confettiMock.mock.calls) {
			expect(opts.disableForReducedMotion).toBe(true);
		}
		expect(confettiMock.shapeFromText).not.toHaveBeenCalled();
	});

	it('does nothing when window is undefined (SSR)', () => {
		vi.stubGlobal('window', undefined);

		fireYaldaBurst();
		fireYaldaTimerStop();
		vi.advanceTimersByTime(500);

		expect(confettiMock).not.toHaveBeenCalled();
	});
});
