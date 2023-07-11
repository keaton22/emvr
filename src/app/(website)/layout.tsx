import Nav from '~/components/nav/Nav'
import Footer from '~/components/footer/Footer'
import Provider from './Provider'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Provider>
				<div className="relative h-full">
					<header className="mb-14 lg:mb-24">
						<Nav />
					</header>
					<main>{children}</main>
					<Footer />
				</div>
			</Provider>
		</>
	)
}
