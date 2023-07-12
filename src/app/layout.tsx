import '~/app/global.css'
import Image from 'next/image'
import { Poppins } from 'next/font/google'
import bgImage from '~/../public/images/bg_lines.svg'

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
			<body className="h-screen">
				<div className="h-full">{children}</div>
			</body>
		</html>
	)
}
