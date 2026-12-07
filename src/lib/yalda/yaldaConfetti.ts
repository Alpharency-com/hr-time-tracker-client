import confetti, { type Shape } from 'canvas-confetti';

// Garnet, pomegranate, candle gold, pistachio, ivory — matches the theme palette.
export const YALDA_COLORS = ['#a3122f', '#d6264f', '#e8bc68', '#7fb685', '#f3e3c3'];

// Rounded pomegranate body with a 3-point crown calyx
const POMEGRANATE_SVG_PATH =
	'M12 2.5 L14.2 5.2 L16.8 3.2 L16.2 6.4 C19.5 7.7 21.5 10.8 21.5 14.3 C21.5 19.2 17.5 22.5 12 22.5 C6.5 22.5 2.5 19.2 2.5 14.3 C2.5 10.8 4.5 7.7 7.8 6.4 L7.2 3.2 L9.8 5.2 Z';

let cachedShapes: Shape[] | null = null;

function getYaldaShapes(): Shape[] {
	if (cachedShapes) return cachedShapes;
	if (typeof document === 'undefined') return ['circle', 'square'];

	const shapes: Shape[] = [];
	try {
		if (typeof confetti.shapeFromPath === 'function') {
			shapes.push(confetti.shapeFromPath({ path: POMEGRANATE_SVG_PATH }));
		}
		if (typeof confetti.shapeFromText === 'function') {
			shapes.push(
				confetti.shapeFromText({ text: '🍉', scalar: 2 }),
				confetti.shapeFromText({ text: '✨', scalar: 2 }),
				confetti.shapeFromText({ text: '🌙', scalar: 2 })
			);
		}
	} catch {
		// Fall back to built-in shapes in headless/mocked environments
	}

	cachedShapes = shapes.length > 0 ? shapes : ['circle', 'square'];
	return cachedShapes;
}

/** Fire a celebratory Yalda burst from the given normalized screen origin. */
export function fireYaldaBurst(origin: { x: number; y: number } = { x: 0.5, y: 0.5 }): void {
	if (typeof window === 'undefined') return;
	void confetti({
		particleCount: 36,
		spread: 68,
		startVelocity: 38,
		origin,
		colors: YALDA_COLORS,
		shapes: getYaldaShapes(),
		scalar: 1.5,
		ticks: 90,
		gravity: 0.85,
		disableForReducedMotion: true
	});
}

/** Fire a crisp mini celebration from bottom-center when stopping a timer. */
export function fireYaldaTimerStop(): void {
	if (typeof window === 'undefined') return;
	void confetti({
		particleCount: 28,
		spread: 60,
		startVelocity: 34,
		origin: { x: 0.5, y: 0.78 },
		colors: YALDA_COLORS,
		shapes: getYaldaShapes(),
		scalar: 1.4,
		ticks: 85,
		gravity: 0.9,
		disableForReducedMotion: true
	});
}
