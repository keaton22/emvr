import Link from 'next/link'

interface MobileLinkDefinition {
	href: string
	children: string
}
export default function MobileLink({ href, children }: MobileLinkDefinition) {
	return (
		<li className="">
			<Link href={href}>{children}</Link>
		</li>
	)
}
