import StandardNavLink from './StandardNavLink'

export default function StandardNav() {
	return (
		<div>
			<ul className="flex gap-8">
				<StandardNavLink href="/">Home</StandardNavLink>
				<StandardNavLink href="/rooms">Rooms</StandardNavLink>
				<StandardNavLink href="/about">About</StandardNavLink>
			</ul>
		</div>
	)
}
