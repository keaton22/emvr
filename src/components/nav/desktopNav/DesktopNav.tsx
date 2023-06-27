import StandardNavLink from './DesktopNavLink'

export default function DesktopNav() {
	return (
		<div>
			<ul className="flex gap-8">
				<StandardNavLink href="/">Home</StandardNavLink>
				<StandardNavLink href="/rooms-j">Rooms</StandardNavLink>
				<StandardNavLink href="/about">About</StandardNavLink>
			</ul>
		</div>
	)
}
