interface FooterButtonDefinition {
	children: React.ReactNode
}

export default function FooterButton({ children }: FooterButtonDefinition) {
	return (
		<button className="relative flex h-11 w-11 items-center justify-center rounded-full bg-emvr-gray-100 p-3 shadow-emvr-box-shadow hover:bg-gray-200">
			{children}
		</button>
	)
}
