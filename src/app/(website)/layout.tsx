import Nav from '~/components/nav/Nav'
import Footer from '~/components/footer/Footer'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<header className="mb-14 lg:mb-24">
				<Nav />
			</header>
			<main>{children}</main>
			<Footer />
		</>
	)
}
