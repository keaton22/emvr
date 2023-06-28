import Link from 'next/link'

interface FooterLinkDefinition {
	href: string
	children: React.ReactNode
}

export default function FooterLink({ href, children }: FooterLinkDefinition) {
	return (
		<li>
			<Link
				href={href}
				target="_blank"
			>
				{children}
			</Link>
		</li>
	)
}
