import { describe, it, expect, vi, beforeEach } from 'vitest';

const confettiMock = vi.hoisted(() =>
	Object.assign(vi.fn(), {
		shapeFromPath: vi.fn((opts: { path: string }) => ({ type: 'path', path: opts.path })),
		shapeFromText: vi.fn((opts: { text: string }) => ({ type: 'text', text: opts.text }))
	})
);

vi.mock('canvas-confetti', () => ({
	default: confettiMock
}));

import { YALDA_COLORS, fireYaldaBurst, fireYaldaTimerStop } from '../yaldaConfetti';

describe('yaldaConfetti', () => {
	beforeEach(() => {
		confettiMock.mockClear();
		vi.stubGlobal('window', {});
	});

	it('fires a burst with Yalda colors, reduced-motion guard, and custom origin', () => {
		fireYaldaBurst({ x: 0.25, y: 0.75 });

		expect(confettiMock).toHaveBeenCalledTimes(1);
		expect(confettiMock).toHaveBeenCalledWith(
			expect.objectContaining({
				origin: { x: 0.25, y: 0.75 },
				colors: YALDA_COLORS,
				disableForReducedMotion: true
			})
		);
	});

	it('fires a bottom-center mini celebration on timer stop', () => {
		fireYaldaTimerStop();

		expect(confettiMock).toHaveBeenCalledTimes(1);
		expect(confettiMock).toHaveBeenCalledWith(
			expect.objectContaining({
				origin: { x: 0.5, y: 0.78 },
				colors: YALDA_COLORS,
				disableForReducedMotion: true
			})
		);
	});

	it('does nothing when window is undefined (SSR)', () => {
		vi.stubGlobal('window', undefined);

		fireYaldaBurst();
		fireYaldaTimerStop();

		expect(confettiMock).not.toHaveBeenCalled();
	});
});
