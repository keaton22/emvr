import '~/app/global.css'
import { Poppins } from '@next/font/google'

import Menu from './components/common/Menu'

export const metadata = {
	title: 'EMVR',
	description: 'Next Generation EMDR',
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
			<body className="px-12 py-8">
				<header>
					{/* <div>
						<button className="h-12 w-12 rounded-full bg-[#D5E3DC]"></button>
					</div>
					<Image
						src={emvrLogo}
						alt="EMVR logo"
					/> */}
					<Menu />
				</header>
				<main>{children}</main>
			</body>
		</html>
	)
}
