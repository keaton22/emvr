'use client'

import { usePathname } from 'next/navigation'
import MobileNavLink from './MobileNavLink'

interface Prop {
	isOpen: boolean
	handleClose: () => void
}

export default function MobileNavPanel({ isOpen, handleClose }: Prop) {
	const pathname = usePathname()
	return (
		<nav
			aria-label="mobile menu"
			className={`fixed left-0 right-0 top-[127px] z-50 flex justify-center bg-emvr-green-50 pb-[50px] pt-[50px]  transition-all duration-300 ease-in-out ${
				isOpen ? 'translate-x-0 opacity-100' : 'translate-x-[-100%] opacity-0'
			}`}
		>
			<ul className="flex flex-col justify-start gap-[50px]">
				<MobileNavLink
					href="/"
					pathname={pathname}
					handleClose={handleClose}
				>
					Home
				</MobileNavLink>
				<MobileNavLink
					href="/rooms"
					pathname={pathname}
					handleClose={handleClose}
				>
					Rooms
				</MobileNavLink>
				<MobileNavLink
					href="/about"
					pathname={pathname}
					handleClose={handleClose}
				>
					About
				</MobileNavLink>
				<MobileNavLink
					href="/contact"
					pathname={pathname}
					handleClose={handleClose}
				>
					Contact
				</MobileNavLink>
			</ul>
		</nav>
	)
}
