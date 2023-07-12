import Nav from '~/components/nav/Nav'
import Footer from '~/components/footer/Footer'
import Provider from './Provider'
import Image from 'next/image'
import bgImage from '~/../public/images/bg_lines.svg'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Provider>
				<div className="relative h-full bg-gradient-to-bl from-emvr-green-200 via-emvr-green-100 to-emvr-green-50 bg-cover bg-no-repeat">
					<Image
						src={bgImage}
						alt="background image"
						className="absolute h-full w-full object-cover"
					/>
					<div className="relative px-8 py-12 md:px-24 lg:px-52">
						<header className="mb-14 lg:mb-24">
							<Nav />
						</header>
						<main>{children}</main>
						<Footer />
					</div>
				</div>
			</Provider>
		</>
	)
}
