'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface StandardNavLinkDefinition {
	href: string
	children: string
}

export default function StandardNavLink({ href, children }: StandardNavLinkDefinition) {
	const pathname = usePathname()
	return (
		<li>
			<Link
				href={href}
				aria-aria-current={`${pathname === href ? 'page' : false}`}
				className={`bg-emvr-green-100 text-emvr-gray-400 font-poppins flex h-8 w-28 items-center justify-center rounded-full p-1.5 text-xs font-semibold uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
					pathname === href
						? 'shadow-emvr-inner-shadow decoration-emvr-green-400 underline decoration-2 underline-offset-2'
						: 'shadow-emvr-box-shadow'
				}`}
			>
				{children}
			</Link>
		</li>
	)
}
