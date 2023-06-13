import Image from 'next/image'
import MobileNav from './nav/mobileNav/MobileNav'
import StandardNav from './nav/standardNav/StandardNav'
import EmvrLogo from 'public/images/emvr-logo.png'

export default function Menu() {
	return (
		<>
			<div className="flex items-center justify-between">
				<div className="order-1 lg:hidden">
					<MobileNav />
				</div>
				<div className="hidden lg:order-2 lg:block">
					<StandardNav />
				</div>
				<div className="order-2 lg:order-1">
					<Image
						src={EmvrLogo}
						alt="EMVR Logo"
						width={150}
						priority={true}
					/>
				</div>
			</div>
		</>
	)
}
