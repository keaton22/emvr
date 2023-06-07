import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface MobileNavLinkDefinition {
	href: string
	pathname: string | null
	handleClose: () => void
	children: string
}
export default function MobileNavLink({ href, handleClose, children }: MobileNavLinkDefinition) {
	const pathname = usePathname()
	return (
		<li>
			<Link
				onClick={handleClose}
				href={href}
				aria-current={pathname === href ? 'page' : false}
				className={`font-poppins bg-emvr-green-50  text-emvr-gray-400 flex w-52 justify-center rounded-full px-8 py-4 text-base font-semibold uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
					pathname === href ? 'shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow'
				}`}
			>
				{children}
			</Link>
		</li>
	)
}
