import { shamsi } from './yaldaSeason';

const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2026, 11, 9, 0, 51);

// shortcut: mean synodic month, off by up to ~half a day from the true phase.
export function moonPhase(date: Date): { fraction: number; waxing: boolean } {
	const age = ((((date.getTime() - NEW_MOON) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC;
	return { fraction: (1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2, waxing: age < SYNODIC / 2 };
}

/** 20:00 Tehran (16:30 UTC) on 30 Azar of the Shamsi year containing todayIso. */
export function yaldaNight(todayIso: string): Date {
	const year = shamsi(todayIso).year;
	for (let t = Date.UTC(+todayIso.slice(0, 4) - 1, 10, 15); ; t += 86400000) {
		const iso = new Date(t).toISOString().slice(0, 10);
		const s = shamsi(iso);
		if (s.year === year && s.month === 9 && s.day === 30) return new Date(`${iso}T16:30:00Z`);
		if (t > Date.UTC(+todayIso.slice(0, 4) + 1, 0, 1)) throw new Error('30 Azar not found');
	}
}

export function moonSvgDataUri({
	fraction,
	waxing
}: {
	fraction: number;
	waxing: boolean;
}): string {
	const rx = (16 * Math.abs(1 - 2 * fraction)).toFixed(2);
	const sweep = fraction > 0.5 ? 1 : 0;
	const lit = `M20 4A16 16 0 0 1 20 36A${rx} 16 0 0 ${sweep} 20 4Z`;
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">` +
		`<circle cx="20" cy="20" r="16" fill="#f3d28c" opacity="0.12"/>` +
		`<g transform="${waxing ? '' : 'translate(40 0) scale(-1 1)'}">` +
		`<path d="${lit}" fill="#f3d28c"/>` +
		`<g fill="#b8975a" opacity="0.22" clip-path="url(#c)"><circle cx="24" cy="15" r="3"/><circle cx="27" cy="24" r="2.4"/><circle cx="21" cy="29" r="1.8"/></g>` +
		`</g><defs><clipPath id="c"><path d="${lit}"/></clipPath></defs></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
