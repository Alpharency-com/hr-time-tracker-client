import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';
import daisyui from 'daisyui';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		extend: {}
	},

	plugins: [typography, forms, daisyui],

	daisyui: {
		themes: [
			{
				...require('daisyui/src/theming/themes'),
				web3hub: {
					primary: 'oklch(65% 0.20 245)',
					'primary-content': 'oklch(97% 0.01 255)',

					secondary: 'oklch(60% 0.22 310)',
					'secondary-content': 'oklch(97% 0.01 255)',

					accent: 'oklch(62% 0.20 290)',
					'accent-content': 'oklch(97% 0.01 255)',

					neutral: 'oklch(40% 0.025 255)',
					'neutral-content': 'oklch(85% 0.01 255)',

					'base-100': 'oklch(12% 0.01 255)', // slightly lighter
					'base-200': 'oklch(18% 0.015 255)', // more diff from base-100
					'base-300': 'oklch(25% 0.02 255)', // card background
					'base-content': 'oklch(97% 0.01 255)',

					info: 'oklch(70% 0.18 235)',
					'info-content': 'oklch(97% 0.01 255)',

					success: 'oklch(68% 0.16 150)',
					'success-content': 'oklch(97% 0.01 255)',

					warning: 'oklch(75% 0.20 75)',
					'warning-content': 'oklch(97% 0.01 255)',

					error: 'oklch(62% 0.22 30)',
					'error-content': 'oklch(97% 0.01 255)'
				},
				// Yalda (شب یلدا): Persian-carpet palette for the longest night —
				// midnight indigo ground, pomegranate garnet, pistachio, candle
				// gold and ivory parchment text.
				yalda: {
					'color-scheme': 'dark', // native scrollbars, date pickers, form controls
					primary: 'oklch(50% 0.185 20)', // pomegranate garnet
					'primary-content': 'oklch(97% 0.025 85)',

					secondary: 'oklch(66% 0.11 150)', // pistachio / watermelon rind
					'secondary-content': 'oklch(20% 0.04 150)',

					accent: 'oklch(80% 0.125 80)', // candle gold
					'accent-content': 'oklch(22% 0.05 60)',

					neutral: 'oklch(30% 0.06 282)',
					'neutral-content': 'oklch(93% 0.03 82)',

					'base-100': 'oklch(17% 0.045 282)', // midnight indigo
					'base-200': 'oklch(21% 0.052 284)',
					'base-300': 'oklch(28% 0.06 286)',
					'base-content': 'oklch(93% 0.03 82)', // ivory parchment

					info: 'oklch(74% 0.09 240)',
					'info-content': 'oklch(18% 0.04 250)',

					success: 'oklch(70% 0.13 152)',
					'success-content': 'oklch(18% 0.04 152)',

					warning: 'oklch(80% 0.125 80)',
					'warning-content': 'oklch(22% 0.05 60)',

					error: 'oklch(62% 0.2 28)',
					'error-content': 'oklch(97% 0.02 30)',

					'--rounded-box': '1rem',
					'--rounded-btn': '0.6rem'
				}
			}
		]
	}
} as Config;
