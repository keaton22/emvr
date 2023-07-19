import Link from 'next/link'
import Image from 'next/image'
import MobileNav from './mobileNav/MobileNav'
import DesktopNav from './desktopNav/DesktopNav'
import EmvrLogo from 'public/images/emvr-logo.png'

export default function Nav() {
	return (
		<>
			<div className="flex items-center justify-between">
				<div className="order-1 lg:hidden">
					<MobileNav />
				</div>
				<div className="hidden lg:order-2 lg:block">
					<DesktopNav />
				</div>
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
