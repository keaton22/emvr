import Button from './Button'
// import MobileNavBtn from './_MobileNavBtn'

import Link from 'next/link'
import Image from 'next/image'
import MobileNav from './nav/mobileNav/MobileNav'
import EmvrLogo from 'public/images/emvr-logo.png'

export default function Menu() {
	return (
		<>
			<div className="flex items-center justify-between">
				<MobileNav />

				<Image
					src={EmvrLogo}
					alt="EMVR Logo"
					width={150}
					priority={true}
				/>
			</div>
		</>
	)
}
