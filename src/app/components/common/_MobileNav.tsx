import Link from 'next/link'
import Button from './Button'

import MobileLink from './_MobileLink'

interface MobileNavDefinitions {
	isOpen: boolean
}

export default function MobileNav({ isOpen }: MobileNavDefinitions) {
	return (
		<nav
			className={`bg-emvr-green-50 fixed left-0 right-0 top-[127px] flex justify-center pb-[50px] pt-[50px]  transition-transform duration-300 ease-in-out ${
				isOpen ? 'translate-x-0' : 'translate-x-[-100%]'
			}`}
		>
			<ul className="flex flex-col justify-start gap-[50px]">
				<MobileLink href="/">Home</MobileLink>
				<MobileLink href="/rooms">Rooms</MobileLink>
				<MobileLink href="/about">About</MobileLink>
			</ul>
		</nav>
	)
}
