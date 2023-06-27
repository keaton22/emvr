import Menu from '~/components/Menu'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<header className="mb-14 lg:mb-24">
				<Menu />
			</header>
			<main>{children}</main>
		</>
	)
}
