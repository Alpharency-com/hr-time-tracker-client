// Color helpers: resolve CSS colors (oklch/var) to hex via a 1x1 canvas.

let canvasCtx: CanvasRenderingContext2D;

/** Paint a CSS color and read the resulting pixel back as a hex string. */
export const resolveCssColor = (cssColor: string): string => {
	if (!canvasCtx) {
		const canvas = document.createElement('canvas');
		canvas.width = 1;
		canvas.height = 1;
		canvasCtx = canvas.getContext('2d', { willReadFrequently: true })!;
	}
	canvasCtx.clearRect(0, 0, 1, 1);
	canvasCtx.fillStyle = cssColor;
	canvasCtx.fillRect(0, 0, 1, 1);
	const [r, g, b, a] = canvasCtx.getImageData(0, 0, 1, 1).data;
	const toHex = (value: number) => value.toString(16).padStart(2, '0');
	return `#${toHex(r)}${toHex(g)}${toHex(b)}${a === 255 ? '' : toHex(a)}`;
};

/**
 * Approximate relative luminance (0..1) of a hex color like `#0e1726` or
 * `#0e1726aa`. Used to pick theme-aware blending per backdrop.
 */
export const hexLuminance = (hex: string): number => {
	const clean = hex.replace('#', '');
	const r = parseInt(clean.slice(0, 2), 16) / 255;
	const g = parseInt(clean.slice(2, 4), 16) / 255;
	const b = parseInt(clean.slice(4, 6), 16) / 255;
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
