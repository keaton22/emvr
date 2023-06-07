import Button from './Button'
import MobileNavBtn from './MobileNavBtn'

import Link from 'next/link'
import Image from 'next/image'
import EmvrLogo from 'public/images/emvr-logo.png'

export default function Menu() {
	return (
		<>
			<div className="flex items-center justify-between">
				<MobileNavBtn />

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
