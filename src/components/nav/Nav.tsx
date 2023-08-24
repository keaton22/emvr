'use client'
import Link from 'next/link'
import Image from 'next/image'
import MobileNav from './mobileNav/MobileNav'
import DesktopNav from './desktopNav/DesktopNav'
import EmvrLogo from 'public/images/emvr-logo.png'
import { useWindowSize } from 'usehooks-ts'

export default function Nav() {
	const { width: windowWidth } = useWindowSize()
	return (
		<>
			<div className="flex items-center justify-between">
				{windowWidth < 1024 ? (
					<div>
						<MobileNav />
					</div>
				) : (
					<div>
						<DesktopNav />
					</div>
				)}
				<div className="order-2 lg:order-1">
					<Link href={'/'}>
						<Image
							src={EmvrLogo}
							alt="EMVR Logo"
							width={150}
							priority={true}
						/>
					</Link>
				</div>
			</div>
		</>
	)
}
