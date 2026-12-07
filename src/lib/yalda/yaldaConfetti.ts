import confetti, { type Shape } from 'canvas-confetti';

// Garnet, pomegranate, ruby aril, candle gold, pistachio, ivory — matches the theme palette.
export const YALDA_COLORS = ['#a3122f', '#d6264f', '#e62e58', '#e8bc68', '#7fb685', '#f3e3c3'];

const REDS = ['#e62e58', '#ff4d6d', '#d6264f'];
const GOLDS = ['#f4b942', '#ffd77a', '#e8bc68'];
const WATERMELON = ['#ff4d6d', '#e62e58', '#8fd19e'];
const PISTACHIO = ['#8fd19e', '#7fb685'];

const PATHS = {
	// Rounded pomegranate body with a 3-point crown calyx
	pomegranate:
		'M12 2.5 L14.2 5.2 L16.8 3.2 L16.2 6.4 C19.5 7.7 21.5 10.8 21.5 14.3 C21.5 19.2 17.5 22.5 12 22.5 C6.5 22.5 2.5 19.2 2.5 14.3 C2.5 10.8 4.5 7.7 7.8 6.4 L7.2 3.2 L9.8 5.2 Z',
	// Teardrop aril (seed)
	aril: 'M12 2 C15 7 18.5 10.5 18.5 14.5 C18.5 18.4 15.6 22 12 22 C8.4 22 5.5 18.4 5.5 14.5 C5.5 10.5 9 7 12 2 Z',
	// Watermelon slice (semicircle)
	watermelon: 'M2 8 L22 8 C22 14.6 17.5 20 12 20 C6.5 20 2 14.6 2 8 Z',
	// Eight-pointed khatam / shamseh star
	star: 'M12 1 L14.4 7.2 L20.5 3.5 L16.8 9.6 L23 12 L16.8 14.4 L20.5 20.5 L14.4 16.8 L12 23 L9.6 16.8 L3.5 20.5 L7.2 14.4 L1 12 L7.2 9.6 L3.5 3.5 L9.6 7.2 Z',
	// Pistachio leaf
	leaf: 'M12 2 C18 7 19 15 12 22 C5 15 6 7 12 2 Z'
};

type ShapeKey = keyof typeof PATHS;

let cachedShapes: Record<ShapeKey, Shape> | null = null;

function getShape(key: ShapeKey): Shape[] {
	if (typeof document === 'undefined') return ['circle', 'square'];
	if (!cachedShapes) {
		try {
			if (typeof confetti.shapeFromPath !== 'function') throw new Error('no shapeFromPath');
			cachedShapes = Object.fromEntries(
				(Object.keys(PATHS) as ShapeKey[]).map((k) => [k, confetti.shapeFromPath({ path: PATHS[k] })])
			) as Record<ShapeKey, Shape>;
		} catch {
			// Fall back to built-in shapes in headless/mocked environments
			return ['circle', 'square'];
		}
	}
	return [cachedShapes[key]];
}

type Origin = { x: number; y: number };

function fire(opts: confetti.Options & { shape: ShapeKey; colors: string[] }): void {
	const { shape, ...rest } = opts;
	void confetti({ shapes: getShape(shape), disableForReducedMotion: true, ...rest });
}

/** Fire a celebratory Yalda burst from the given normalized screen origin. */
export function fireYaldaBurst(origin: Origin = { x: 0.5, y: 0.5 }): void {
	if (typeof window === 'undefined') return;
	const base = { origin, spread: 360, startVelocity: 22, ticks: 80, gravity: 0.8 };
	fire({ ...base, shape: 'aril', colors: REDS, particleCount: 20, scalar: 2.1 });
	fire({ ...base, shape: 'pomegranate', colors: REDS, particleCount: 12, scalar: 2.6 });
	fire({ ...base, shape: 'star', colors: GOLDS, particleCount: 8, scalar: 2.1 });
}

/** Fire a mini Yalda celebration: side cannons plus a starry shower. */
export function fireYaldaTimerStop(): void {
	if (typeof window === 'undefined') return;
	const cannon = { spread: 55, startVelocity: 48, ticks: 90, gravity: 0.9 };
	for (const [x, angle] of [
		[0, 60],
		[1, 120]
	]) {
		const side = { ...cannon, origin: { x, y: 1 }, angle };
		fire({ ...side, shape: 'pomegranate', colors: REDS, particleCount: 6, scalar: 2.6 });
		fire({ ...side, shape: 'aril', colors: REDS, particleCount: 6, scalar: 2.1 });
		fire({ ...side, shape: 'watermelon', colors: WATERMELON, particleCount: 4, scalar: 2.4 });
		fire({ ...side, shape: 'leaf', colors: PISTACHIO, particleCount: 4, scalar: 2.1 });
	}
	// Slow gold stars drifting down from the top for a "starry night" feel
	setTimeout(() => {
		if (typeof window === 'undefined') return;
		fire({
			shape: 'star',
			colors: GOLDS,
			particleCount: 16,
			origin: { x: 0.5, y: 0 },
			spread: 120,
			angle: 90,
			startVelocity: 12,
			gravity: 0.35,
			drift: 0.3,
			flat: true,
			ticks: 220,
			scalar: 2.2
		});
	}, 200);
}
