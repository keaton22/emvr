import Link from 'next/link'

interface RoomLinkDefinition {
	href: string
	children: string
}

export default function RoomLink({ href, children }: RoomLinkDefinition) {
	return (
		<Link
			href={href}
			className="button w-full rounded-full bg-emvr-green-400 px-4 py-3 font-poppins uppercase tracking-widest text-white shadow-emvr-box-shadow hover:bg-emvr-green-500"
		>
			{children}
		</Link>
	)
}
