import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface MobileNavLinkPropsDefinition {
	href: string
	pathname: string | null
	handleClose: () => void
	children: string
}
export default function MobileNavLink({ href, handleClose, children }: MobileNavLinkPropsDefinition) {
	const pathname = usePathname()
	const isCurrentPage = pathname === href

	return (
		<li>
			<Link
				onClick={handleClose}
				href={href}
				aria-current={isCurrentPage ? 'page' : false}
				className={`flex w-52  justify-center rounded-full bg-emvr-green-50 px-8 py-4 font-poppins text-base font-semibold uppercase text-emvr-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
					isCurrentPage ? 'shadow-emvr-inner-shadow' : 'shadow-emvr-box-shadow'
				}`}
				tabIndex={0}
			>
				{children}
			</Link>
		</li>
	)
}
