import Link from 'next/link'

interface RoomLinkDefinition {
	href: string
	children: string
	isDisabled: boolean
}

export default function RoomLink({ href, children, isDisabled }: RoomLinkDefinition) {
	return isDisabled ? (
		<button className="block w-full rounded-full bg-emvr-gray-200 px-4 py-3 shadow-emvr-box-shadow hover:bg-emvr-green-500">
			<Link
				href={href}
				className="font-poppins font-semibold uppercase tracking-widest text-white"
			>
				{children}
			</Link>
		</button>
	) : (
		<button className="block w-full rounded-full bg-emvr-green-400 px-4 py-3 shadow-emvr-box-shadow hover:bg-emvr-green-500">
			<Link
				href={href}
				className="font-poppins font-semibold uppercase tracking-widest text-white"
			>
				{children}
			</Link>
		</button>
	)
}
