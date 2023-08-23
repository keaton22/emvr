/** @type {import('tailwindcss').Config} */
const { fontFamily } = require('tailwindcss/defaultTheme')
module.exports = {
	content: {
		relative: true,
		files: [
			'./app/**/*.{js,ts,jsx,tsx,mdx}', // Note the addition of the `app` directory.
			'./pages/**/*.{js,ts,jsx,tsx,mdx}',
			'./components/**/*.{js,ts,jsx,tsx,mdx}',

			// Or if using `src` directory:
			'./src/**/*.{js,ts,jsx,tsx,mdx}',
		],
	},
	theme: {
		extend: {
			animation: {
				slideDown: 'slideDown 300ms cubic-bezier(0.87, 0, 0.13, 1)',
				slideUp: 'slideUp 300ms cubic-bezier(0.87, 0, 0.13, 1)',
			},
			boxShadow: {
				'emvr-box-shadow': '-6px -4px 15px 0px #FFFFFF, 4px 4px 15px 0px #C3C3C3',
				'emvr-inner-shadow': 'inset -2px -2px 6px 0px #FFFFFF, inset 2px 2px 6px 0px #ABAEB2',
				'emvr-indicator-box-shadow': '-6px -4px 15px 0px #FFFFFF, 1px 1px 3px 0px rgba(0, 0, 0, .25)',
				'emvr-indicator-inner-shadow': 'inset -2px -2px 6px 0px #FFFFFF, inset 2px 2px 6px 0px #ABAEB2',
				// legacy styles below - remove after contemporary styles are applied
				'toggle-active': 'inset 5px 5px 5px #7b9f90, inset -5px -5px 5px #b1e5d0',
				'toggle-inactive': 'inset 5px 5px 5px #aeaeae, inset -5px -5px 5px #eeeeee',

				'progress-active': 'inset 4px 4px 4px #7b9f90, inset -4px -4px 4px #b1e5d0',
				'progress-inactive': 'inset 4px 4px 4px #7b818a, inset -4px -4px 4px #bdc5d4',
				'progress-base': 'inset 4px 4px 4px #aeaeae, inset -4px -4px 4px #eeeeee',

				'radio-active': 'inset 3px 3px 3px #77998b, inset -3px -3px 3px #b6ebd5',
				'radio-inactive': ' inset 3px 3px 3px #7b818a, inset -3px -3px 3px #bdc5d4',
				'radio-base': '',
			},
			colors: {
				emvr: {
					green: {
						// emvr-green-400 is 'primary green'
						'50': '#E7EFEC',
						'100': '#DEEBE5',
						'150': '#CDDFD7',
						'200': '#9CCFC3',
						'300': '#4BA38D',
						'400': '#048565',
						'500': '#006C51',
						'600': '#005F47',
						'700': '#3F665C',
					},
					gray: {
						'50': '#F7F7F7',
						'60': '#F3F4F3',
						'100': '#EBECEB',
						'200': '#B7B7B7',
						'300': '#8A8A8A',
						'400': '#555555',
						'500': '#3C3C3C',
					},
				},
			},
			fontFamily: {
				// poppins: "'Poppins', serif",
				poppins: ['var(--font-poppins)'],
			},
			keyframes: {
				slideDown: {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				slideUp: {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
			},
		},
	},
	plugins: [require('tailwindcss/plugin')],
}
