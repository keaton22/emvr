import '~/app/global.css'
import { Poppins } from 'next/font/google'

export const metadata = {
	title: {
		default: 'emVR',
		template: '%s | emVR',
	},
	description: 'Eye Movement Desensitization and Reprocessing (EMDR) therapy in Virtual Reality',
}

const poppins = Poppins({
	weight: ['200', '300', '400', '500', '600'],
	style: 'normal',
	subsets: ['latin'],
	variable: '--font-poppins',
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html
			lang="en"
			className={`${poppins.variable}`}
		>
			<body className="px-8 py-12 md:px-24">
				<div className="mx-auto max-w-6xl">{children}</div>
			</body>
		</html>
	)
}
