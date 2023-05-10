/** @type {import('tailwindcss').Config} */
module.exports = {
	content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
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
				// green
				// emvr-green-400 is 'primary green'
				'emvr-green-50': '#E7EFEC',
				'emvr-green-100': '#DEEBE5',
				'emvr-green-200': '#9CCFC3',
				'emvr-green-300': '#4BA38D',
				'emvr-green-400': '#048565',
				'emvr-green-500': '#006C51',
				'emvr-green-600': '#005F47',
				'emvr-green-700': '#3F665C',
				// gray
				'emvr-gray-50': '#F7F7F7',
				'emvr-gray-60': '#F3F4F3',
				'emvr-gray-100': '#EBECEB',
				'emvr-gray-200': '#B7B7B7',
				'emvr-gray-300': '#8A8A8A',
				'emvr-gray-400': '#555555',
				'emvr-gray-500': '#3C3C3C',
				// legacy styles below - remove after contemporary styles are applied
				'primary-green-active': '#96C2B0',
			},
			fontFamily: {
				poppins: "'Poppins', serif",
			},
		},
	},
	plugins: [require('tailwindcss/plugin'), require('@tailwindcss/container-queries')],
}
