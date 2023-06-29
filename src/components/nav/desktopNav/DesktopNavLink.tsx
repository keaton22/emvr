'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface StandardNavLinkDefinition {
	href: string
	children: string
}

export default function DesktopNavLink({ href, children }: StandardNavLinkDefinition) {
	const pathname = usePathname()
	const isCurrentPage = pathname === href

	return (
		<li>
			<Link
				href={href}
				aria-current={isCurrentPage ? 'page' : false}
				className={`flex h-8 w-28 items-center justify-center rounded-full bg-emvr-green-100 p-1.5 font-poppins text-xs font-semibold uppercase text-emvr-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
					isCurrentPage
						? 'underline decoration-emvr-green-400 decoration-2 underline-offset-2 shadow-emvr-inner-shadow'
						: 'shadow-emvr-box-shadow'
				}`}
			>
				{children}
			</Link>
		</li>
	)
}
